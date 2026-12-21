import express from 'express';
import https from 'https';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PRIMARY_ISO_MIRROR =
  'https://cdimage.ubuntu.com/kubuntu/releases/noble/release/kubuntu-24.04.3-desktop-amd64.iso';
const FALLBACK_ISO_MIRROR =
  'https://releases.ubuntu.com/noble/ubuntu-24.04.3-desktop-amd64.iso';
const DEFAULT_APP_HOST =
  'ais-pre-qppoiiiphvjjekw5rlouf3-408709554194.europe-west2.run.app';
const ALLOWED_ISO_HOSTS = new Set([
  'cdimage.ubuntu.com',
  'releases.ubuntu.com',
  'old-releases.ubuntu.com',
]);

function isAllowedIsoMirrorUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password) {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    // Block loopback, link-local metadata, and private IP literals
    if (
      host === 'localhost' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      /^127\./.test(host) ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^169\.254\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return false;
    }
    return (
      ALLOWED_ISO_HOSTS.has(host) ||
      host.endsWith('.ubuntu.com') ||
      host.endsWith('.canonical.com')
    );
  } catch {
    return false;
  }
}

function getSafeOriginUrl(req: express.Request): string {
  const rawProtoHeader = Array.isArray(req.headers['x-forwarded-proto'])
    ? req.headers['x-forwarded-proto'][0]
    : req.headers['x-forwarded-proto'];
  const firstProto = (rawProtoHeader || req.protocol || 'https')
    .split(',')[0]
    .trim()
    .toLowerCase();
  const safeProto = firstProto === 'http' ? 'http' : 'https';

  const rawHost = (req.headers.host || '').trim();
  const isValidHost =
    rawHost.length > 0 &&
    rawHost.length <= 120 &&
    /^[a-zA-Z0-9.-]+(?::\d{1,5})?$/.test(rawHost) &&
    !rawHost.includes('..');
  const safeHost = isValidHost ? rawHost : DEFAULT_APP_HOST;

  try {
    const parsed = new URL(`${safeProto}://${safeHost}`);
    return parsed.origin;
  } catch {
    return `https://${DEFAULT_APP_HOST}`;
  }
}

/**
 * Builds the exact 741-byte boot/grub/grub.cfg (Sector 1953) and 506-byte
 * boot/grub/loopback.cfg (Sector 3059) so GRUB / Ventoy boots directly as
 * "Demarrer / Installer AetherOS 24.11" and passes
 * cloud-config-url=file:///cdrom/.disk/release_notes_url to the Linux kernel
 * for 100% automatic offline + online AetherOS desktop initialization.
 */
function buildPatchedGrubCfg741(): Buffer {
  const targetLen = 741;
  const content = [
    'set timeout=5',
    'loadfont unicode',
    'set menu_color_normal=cyan/black',
    'set menu_color_highlight=black/cyan',
    '',
    'menuentry "Demarrer / Installer AetherOS 24.11" {',
    '\tset gfxpayload=keep',
    '\tlinux\t/casper/vmlinuz cloud-config-url=file:///cdrom/.disk/release_notes_url --- quiet splash',
    '\tinitrd\t/casper/initrd',
    '}',
    'menuentry "AetherOS 24.11 (Mode Graphique Sur)" {',
    '\tset gfxpayload=keep',
    '\tlinux\t/casper/vmlinuz nomodeset cloud-config-url=file:///cdrom/.disk/release_notes_url --- quiet splash',
    '\tinitrd\t/casper/initrd',
    '}',
    'grub_platform',
    'if [ "$grub_platform" = "efi" ]; then',
    "menuentry 'Boot from next volume' {",
    '\texit 1',
    '}',
    "menuentry 'UEFI Firmware Settings' {",
    '\tfwsetup',
    '}',
    'else',
    "menuentry 'Test memory' {",
    '\tlinux16 /boot/memtest86+x64.bin',
    '}',
    'fi',
    '',
  ].join('\n');

  const padded = content.padEnd(targetLen, '\n').slice(0, targetLen);
  return Buffer.from(padded, 'utf8');
}

function buildPatchedLoopbackCfg506(): Buffer {
  const targetLen = 506;
  const content = [
    'set timeout=5',
    'menuentry "Demarrer / Installer AetherOS 24.11" {',
    '\tset gfxpayload=keep',
    '\tlinux\t/casper/vmlinuz iso-scan/filename=${iso_path} cloud-config-url=file:///cdrom/.disk/release_notes_url --- quiet splash',
    '\tinitrd\t/casper/initrd',
    '}',
    'menuentry "AetherOS 24.11 (Mode Graphique Sur)" {',
    '\tset gfxpayload=keep',
    '\tlinux\t/casper/vmlinuz nomodeset iso-scan/filename=${iso_path} cloud-config-url=file:///cdrom/.disk/release_notes_url --- quiet splash',
    '\tinitrd\t/casper/initrd',
    '}',
    '',
  ].join('\n');

  const padded = content.padEnd(targetLen, '\n').slice(0, targetLen);
  return Buffer.from(padded, 'utf8');
}

/**
 * Builds the 100% offline + online #cloud-config payload embedded directly into
 * Sector 774 (/cdrom/.disk/release_notes_url, max 2048 bytes) inside the ISO.
 * When the kernel boots with cloud-config-url=file:///cdrom/.disk/release_notes_url,
 * cloud-init executes this automatically during boot with zero user action!
 */
function buildEmbeddedCloudConfigSector774(appOriginUrl: string): {
  sectorBuf: Buffer;
  byteLen: number;
} {
  const yaml = [
    '#cloud-config',
    'write_files:',
    '  - path: /etc/os-release',
    '    content: |',
    '      PRETTY_NAME="AetherOS 24.11 (CD-Tech Hybrid · Lyra IA + Ollama)"',
    '      NAME="AetherOS"',
    '      VERSION_ID="24.11"',
    '      VERSION="24.11 (CD-Tech Cyberpunk Glass)"',
    '      ID=aetheros',
    '      ID_LIKE="nobara ubuntu debian"',
    `      HOME_URL="${appOriginUrl}"`,
    '  - path: /usr/share/wallpapers/aetheros.svg',
    '    content: |',
    '      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080"><rect width="1920" height="1080" fill="#050814"/><rect x="896" y="410" width="56" height="56" rx="8" fill="#00f0ff"/><rect x="964" y="410" width="56" height="56" rx="8" fill="#6366f1"/><rect x="896" y="478" width="56" height="56" rx="8" fill="#06b6d4"/><rect x="964" y="478" width="56" height="56" rx="8" fill="#d946ef"/><text x="960" y="600" fill="#f8fafc" font-family="sans-serif" font-size="38" font-weight="bold" text-anchor="middle">AetherOS propulse par CD-Tech</text><text x="960" y="642" fill="#00f0ff" font-family="sans-serif" font-size="20" text-anchor="middle">Linux 6.12 · Win32 .exe · Lyra IA + Ollama · Securite Auto</text></svg>',
    '  - path: /usr/local/bin/aetheros-autostart.sh',
    '    permissions: "0755"',
    '    content: |',
    '      #!/bin/bash',
    '      plasma-apply-lookandfeel -a org.kde.breezedark.desktop 2>/dev/null || true',
    '      plasma-apply-wallpaperimage /usr/share/wallpapers/aetheros.svg 2>/dev/null || true',
    '      command -v ollama >/dev/null 2>&1 && (pgrep -x ollama >/dev/null 2>&1 || OLLAMA_ORIGINS="http://127.0.0.1:3411" nohup ollama serve >/dev/null 2>&1 &)',
    `      curl -fsSL -m 4 ${appOriginUrl}/aetheros | bash 2>/dev/null || firefox --kiosk "${appOriginUrl}" 2>/dev/null &`,
    '  - path: /etc/xdg/autostart/aetheros.desktop',
    '    content: |',
    '      [Desktop Entry]',
    '      Type=Application',
    '      Name=AetherOS 24.11 CD-Tech',
    '      Exec=/usr/local/bin/aetheros-autostart.sh',
    '      X-KDE-autostart-after=panel',
  ].join('\n');

  const rawBytes = Buffer.from(yaml, 'utf8');
  const cappedLen = Math.min(2048, rawBytes.length);
  const sectorBuf = Buffer.alloc(2048, 0);
  rawBytes.copy(sectorBuf, 0, 0, cappedLen);

  return { sectorBuf, byteLen: cappedLen };
}

/**
 * Applies all in-place binary patches inside the first 6.4 MB of the ISO stream:
 * 1. Patches ISO-9660 & Joliet Volume Identifiers & .disk/info to "AetherOS 24.11 LTS"
 * 2. Embeds the 100% automatic #cloud-config into Sector 774 (/cdrom/.disk/release_notes_url)
 *    and updates its ISO-9660 (offset 76476) + Joliet (offset 856360) directory record lengths
 * 3. Replaces boot/grub/grub.cfg (Sector 1953) and boot/grub/loopback.cfg (Sector 3059)
 *    with the AetherOS GRUB menu + cloud-config-url=file:///cdrom/.disk/release_notes_url
 */
function patchIsoHeaderBufferInPlace(fullHeader: Buffer, appOriginUrl: string): void {
  // 1. Exact-length Volume ID & .disk/info branding patches
  const textPatches: Array<[Buffer, Buffer]> = [
    [
      Buffer.from('Kubuntu 24.04.3 LTS "Noble Numbat"', 'utf8'),
      Buffer.from('AetherOS 24.11 LTS "Lumina Hybrid"', 'utf8'),
    ],
    [
      Buffer.from('Kubuntu 24.04.3 LTS', 'utf8'),
      Buffer.from('AetherOS 24.11 LTS ', 'utf8'),
    ],
  ];

  for (const [searchBuf, replaceBuf] of textPatches) {
    if (searchBuf.length !== replaceBuf.length) continue;
    let idx = 0;
    while ((idx = fullHeader.indexOf(searchBuf, idx)) !== -1) {
      replaceBuf.copy(fullHeader, idx);
      idx += replaceBuf.length;
    }
  }

  // 2. Patch Sector 774 (byte offset 1585152: /cdrom/.disk/release_notes_url) with our
  // automatic offline+online #cloud-config and update its two directory records
  const sector774Offset = 774 * 2048; // 1,585,152
  if (fullHeader.length >= sector774Offset + 2048) {
    const { sectorBuf, byteLen } = buildEmbeddedCloudConfigSector774(appOriginUrl);
    sectorBuf.copy(fullHeader, sector774Offset);

    // Update directory records pointing to extent 774 (0x03060000 LE + 0x00000306 BE)
    const extent774Pat = Buffer.from([0x06, 0x03, 0x00, 0x00, 0x00, 0x00, 0x03, 0x06]);
    let idx = 0;
    while ((idx = fullHeader.indexOf(extent774Pat, idx)) !== -1) {
      const recStart = idx - 2;
      if (recStart >= 0 && recStart + 18 <= fullHeader.length) {
        fullHeader.writeUInt32LE(byteLen, recStart + 10);
        fullHeader.writeUInt32BE(byteLen, recStart + 14);
      }
      idx += 8;
    }
  }

  // 3. Patch Sector 1953 (byte offset 3999744: /boot/grub/grub.cfg, exact 741 bytes)
  const sector1953Offset = 1953 * 2048; // 3,999,744
  if (fullHeader.length >= sector1953Offset + 741) {
    const grubBuf = buildPatchedGrubCfg741();
    grubBuf.copy(fullHeader, sector1953Offset);
  }

  // 4. Patch Sector 3059 (byte offset 6264832: /boot/grub/loopback.cfg, exact 506 bytes)
  const sector3059Offset = 3059 * 2048; // 6,264,832
  if (fullHeader.length >= sector3059Offset + 506) {
    const loopbackBuf = buildPatchedLoopbackCfg506();
    loopbackBuf.copy(fullHeader, sector3059Offset);
  }
}

/**
 * Generates the live AetherOS transformation script that turns a booted Live USB
 * or newly installed Nobara/Kubuntu/Ubuntu desktop into AetherOS 24.11 CD-Tech.
 */
function generateLiveAetherOsTransformScript(appOriginUrl: string): string {
  return `#!/usr/bin/env bash
# ============================================================================
# TRANSFORMATEUR AUTOMATIQUE — AETHEROS 24.11 PROPULSÉ PAR CD-TECH
# Compatible Nobara 44 / Fedora / Kubuntu / Ubuntu
# ============================================================================
set -uo pipefail

VER_ID="24.11"
ID_LIKE_VAL="nobara ubuntu debian"
if [ -f /etc/fedora-release ] || command -v dnf5 >/dev/null 2>&1; then
  VER_ID="44"
  ID_LIKE_VAL="nobara fedora"
fi

sudo mkdir -p /usr/share/aetheros /usr/share/wallpapers /usr/local/bin /etc/xdg/autostart /usr/share/sddm/themes/breeze /etc/systemd/system/ollama.service.d

sudo tee /etc/os-release > /dev/null << EOF
PRETTY_NAME="AetherOS 24.11 (CD-Tech Hybrid · Lyra IA + Ollama)"
NAME="AetherOS"
VERSION_ID="\${VER_ID}"
VERSION="24.11 (CD-Tech Cyberpunk Glass)"
ID=aetheros
ID_LIKE="\${ID_LIKE_VAL}"
HOME_URL="${appOriginUrl}"
EOF
sudo cp /etc/os-release /usr/lib/os-release 2>/dev/null || true

sudo tee /usr/share/wallpapers/aetheros.svg > /dev/null << 'EOFSVG'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080"><rect width="1920" height="1080" fill="#060b1a"/><rect x="896" y="420" width="56" height="56" rx="8" fill="#00f0ff"/><rect x="964" y="420" width="56" height="56" rx="8" fill="#6366f1"/><rect x="896" y="488" width="56" height="56" rx="8" fill="#06b6d4"/><rect x="964" y="488" width="56" height="56" rx="8" fill="#d946ef"/><text x="960" y="605" fill="#f8fafc" font-family="sans-serif" font-size="38" font-weight="bold" text-anchor="middle">AetherOS propulsé par CD-Tech</text><text x="960" y="646" fill="#00f0ff" font-family="sans-serif" font-size="20" text-anchor="middle">Sécurité Auto Nobara · Lyra IA + Ollama · Apps Windows .exe/DX12</text></svg>
EOFSVG

for wp in /usr/share/wallpapers/Nobara*/contents/images/* /usr/share/wallpapers/Next/contents/images/* /usr/share/backgrounds/nobara*; do
  if [ -e "$wp" ]; then sudo cp /usr/share/wallpapers/aetheros.svg "$wp" 2>/dev/null || true; fi
done
printf '[General]\\nbackground=/usr/share/wallpapers/aetheros.svg\\ntype=image\\n' | sudo tee /usr/share/sddm/themes/breeze/theme.conf.user >/dev/null
if [ -f /etc/plasmalogin.conf ]; then
  sudo sed -i 's|^Image=.*|Image=file:///usr/share/wallpapers/aetheros.svg|' /etc/plasmalogin.conf || true
fi

sudo tee /usr/share/aetheros/index.html > /dev/null << 'EOFHTML'
<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AetherOS 24.11 Hybrid</title><style>
*{box-sizing:border-box;margin:0;padding:0;user-select:none;font:12px system-ui,sans-serif}
:root{--g:linear-gradient(135deg,#042138a8,#140a32a3,#35072ba8);--b:1px solid #00f0ff66}
body{width:100vw;height:100vh;overflow:hidden;background:radial-gradient(circle at 20% 20%,#08253a,#0a0c24 52%,#1c061f);color:#f8fafc}
header{height:38px;background:#060913d0;border-bottom:var(--b);display:flex;align-items:center;justify-content:space-between;padding:0 14px}
.bs{background:linear-gradient(135deg,#22d3ee,#4f46e5,#c026d3);color:#fff;border:0;padding:5px 11px;border-radius:6px;font-weight:700;cursor:pointer}
main{height:calc(100vh - 38px);padding:18px;display:flex;align-items:center;justify-content:center}
.win{width:680px;background:var(--g);backdrop-filter:blur(20px);border:var(--b);border-radius:10px;padding:22px;box-shadow:0 20px 55px #000a}
</style></head><body>
<header><b style="color:#00f0ff">AetherOS 24.11 — CD-Tech</b><button class="bs" onclick="location.href='${appOriginUrl}'">Studio Cloud →</button></header>
<main><div class="win"><h2 style="font-size:20px;color:#38bdf8;margin-bottom:8px">AetherOS 24.11 (CD-Tech) actif sur ce PC</h2><p style="color:#cbd5e1;line-height:1.5">Noyau Linux Hybride + Proton-GE/DX12 + sécurité automatique Nobara (nobara-sync/dnf5) + pont Ollama (127.0.0.1:11434) pour Lyra IA.</p></div></main>
</body></html>
EOFHTML

sudo tee /usr/local/bin/aetheros-open.sh > /dev/null << 'EOFOPEN'
#!/bin/sh
U="\${1:-http://127.0.0.1:3411/index.html}"
[ -n "$WAYLAND_DISPLAY" ] && export MOZ_ENABLE_WAYLAND=1
for b in brave-browser brave google-chrome chromium chromium-browser firefox; do
  if command -v "$b" >/dev/null 2>&1; then
    case "$b" in
      *firefox*) exec "$b" --new-window "$U" ;;
      *) exec "$b" --new-window --no-first-run --disable-infobars --ozone-platform-hint=auto --app="$U" ;;
    esac
  fi
done
exec xdg-open "$U"
EOFOPEN
sudo chmod +x /usr/local/bin/aetheros-open.sh

sudo tee /usr/local/bin/aetheros-autostart.sh > /dev/null << 'EOFSTART'
#!/bin/sh
pgrep -f "http.server 3411" >/dev/null 2>&1 || python3 -m http.server 3411 --bind 127.0.0.1 --directory /usr/share/aetheros >/dev/null 2>&1 &
command -v ollama >/dev/null 2>&1 && (pgrep -x ollama >/dev/null 2>&1 || OLLAMA_ORIGINS="http://127.0.0.1:3411" nohup ollama serve >/dev/null 2>&1 &)
lookandfeeltool -a org.kde.breezedark.desktop 2>/dev/null || plasma-apply-lookandfeel -a org.kde.breezedark.desktop 2>/dev/null || true
plasma-apply-wallpaperimage /usr/share/wallpapers/aetheros.svg 2>/dev/null || true
sleep 2
pgrep -f "aetheros-open" >/dev/null 2>&1 || nohup /usr/local/bin/aetheros-open.sh "http://127.0.0.1:3411/index.html" >/dev/null 2>&1 &
EOFSTART
sudo chmod +x /usr/local/bin/aetheros-autostart.sh

sudo tee /etc/xdg/autostart/aetheros.desktop > /dev/null << 'EOFDESK'
[Desktop Entry]
Type=Application
Name=AetherOS 24.11 (CD-Tech)
Exec=/usr/local/bin/aetheros-autostart.sh
X-KDE-autostart-after=panel
EOFDESK

sudo rm -f /etc/xdg/autostart/*nobara* /etc/xdg/autostart/org.kde.plasma-welcome.desktop 2>/dev/null || true

printf '[Service]\\nEnvironment="OLLAMA_ORIGINS=http://127.0.0.1:3411"\\n' | sudo tee /etc/systemd/system/ollama.service.d/aetheros-cors.conf >/dev/null
if command -v ollama >/dev/null 2>&1; then
  sudo systemctl daemon-reload 2>/dev/null || true
  sudo systemctl enable --now ollama 2>/dev/null || true
  pgrep -x ollama >/dev/null 2>&1 || OLLAMA_ORIGINS="http://127.0.0.1:3411" nohup ollama serve >/dev/null 2>&1 &
fi

sudo tee /usr/local/bin/aetheros-autoupdate.sh > /dev/null << 'EOFUPD'
#!/bin/sh
command -v nobara-sync >/dev/null 2>&1 && nobara-sync cli >/var/log/aetheros-update.log 2>&1 || dnf5 upgrade -y --security >/var/log/aetheros-update.log 2>&1 || true
command -v ollama >/dev/null 2>&1 && ollama pull llama3.2 >/dev/null 2>&1 || true
EOFUPD
sudo chmod +x /usr/local/bin/aetheros-autoupdate.sh
sudo tee /etc/systemd/system/aetheros-autoupdate.service > /dev/null << 'EOFSVC'
[Unit]
Description=AetherOS Nobara Auto-Security & Lyra AI Sync
After=network-online.target
[Service]
Type=oneshot
ExecStart=/usr/local/bin/aetheros-autoupdate.sh
EOFSVC
sudo tee /etc/systemd/system/aetheros-autoupdate.timer > /dev/null << 'EOFTMR'
[Unit]
Description=Daily AetherOS Auto-Security Update
[Timer]
OnCalendar=daily
Persistent=true
[Install]
WantedBy=timers.target
EOFTMR
sudo systemctl daemon-reload 2>/dev/null || true
sudo systemctl enable --now aetheros-autoupdate.timer 2>/dev/null || true

if [ -f /etc/default/grub ]; then
  sudo sed -i 's/^GRUB_DISTRIBUTOR=.*/GRUB_DISTRIBUTOR="AetherOS 24.11"/' /etc/default/grub 2>/dev/null || true
  sudo grub2-mkconfig -o /boot/grub2/grub.cfg >/dev/null 2>&1 || sudo update-grub >/dev/null 2>&1 || true
fi

for DESK_DIR in "$HOME/Desktop" "$HOME/Bureau" "$HOME/.config/autostart" "$HOME/.local/share/applications"; do
  mkdir -p "$DESK_DIR"
  cat > "$DESK_DIR/AetherOS-24.11.desktop" << 'EOF'
[Desktop Entry]
Version=1.0
Type=Application
Name=AetherOS 24.11 (CD-Tech)
Comment=Interface Hybride Linux + Windows · Lyra IA & Ollama
Exec=/usr/local/bin/aetheros-autostart.sh
Icon=preferences-system
Terminal=false
Categories=System;
EOF
  chmod +x "$DESK_DIR/AetherOS-24.11.desktop" || true
done

echo "✅ AetherOS 24.11 (CD-Tech) activé ! Ouverture immédiate..."
nohup /usr/local/bin/aetheros-autostart.sh >/dev/null 2>&1 &
`;
}

function streamMergedIsoFromUrl(
  targetUrl: string,
  fallbackUrl: string | null,
  req: express.Request,
  res: express.Response,
  downloadFilename: string,
  appOriginUrl: string,
  redirectsLeft = 4
) {
  if (!isAllowedIsoMirrorUrl(targetUrl)) {
    if (!res.headersSent) {
      res.status(502).send('URL miroir ISO non autorisée.');
    }
    return;
  }

  const upstreamReq = https.get(targetUrl, (upstreamRes) => {
    const statusCode = upstreamRes.statusCode || 500;

    if (
      [301, 302, 303, 307, 308].includes(statusCode) &&
      upstreamRes.headers.location &&
      redirectsLeft > 0
    ) {
      upstreamRes.resume();
      let nextUrl = '';
      try {
        nextUrl = new URL(upstreamRes.headers.location, targetUrl).toString();
      } catch {
        if (!res.headersSent) res.status(502).send('Redirection miroir invalide.');
        return;
      }
      if (!isAllowedIsoMirrorUrl(nextUrl)) {
        if (!res.headersSent) res.status(502).send('Redirection miroir bloquée.');
        return;
      }
      streamMergedIsoFromUrl(
        nextUrl,
        fallbackUrl,
        req,
        res,
        downloadFilename,
        appOriginUrl,
        redirectsLeft - 1
      );
      return;
    }

    if (statusCode !== 200) {
      upstreamRes.resume();
      if (fallbackUrl) {
        streamMergedIsoFromUrl(
          fallbackUrl,
          null,
          req,
          res,
          downloadFilename,
          appOriginUrl,
          4
        );
        return;
      }
      if (!res.headersSent) {
        res.status(502).send('Miroir ISO temporairement indisponible.');
      }
      return;
    }

    const upstreamLen = upstreamRes.headers['content-length']
      ? parseInt(upstreamRes.headers['content-length'], 10)
      : null;

    res.setHeader('Content-Type', 'application/x-iso9660-image');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${downloadFilename}"`
    );
    res.setHeader('Cache-Control', 'no-transform');

    if (upstreamLen && !Number.isNaN(upstreamLen)) {
      res.setHeader('Content-Length', String(upstreamLen));
    }

    if (req.method === 'HEAD') {
      upstreamRes.destroy();
      res.status(200).end();
      return;
    }

    // Buffer the first 6.4 MB (Sectors 0..3124) where PVD, .disk/info,
    // Sector 774 (/cdrom/.disk/release_notes_url), Sector 1953 (grub.cfg),
    // and Sector 3059 (loopback.cfg) reside, patch them in-flight,
    // and stream the remaining 4.23 GB directly at full speed!
    const HEADER_PATCH_BYTES = 6400000;
    const headerChunks: Buffer[] = [];
    let headerBytesCollected = 0;
    let headerFlushed = false;

    upstreamRes.on('data', (chunk: Buffer) => {
      if (res.writableEnded) return;

      if (!headerFlushed) {
        headerChunks.push(chunk);
        headerBytesCollected += chunk.length;

        if (headerBytesCollected >= HEADER_PATCH_BYTES) {
          const fullHeader = Buffer.concat(headerChunks);
          patchIsoHeaderBufferInPlace(fullHeader, appOriginUrl);
          headerChunks.length = 0;
          headerFlushed = true;

          const canContinue = res.write(fullHeader);
          if (!canContinue) {
            upstreamRes.pause();
            res.once('drain', () => upstreamRes.resume());
          }
        }
        return;
      }

      const canContinue = res.write(chunk);
      if (!canContinue) {
        upstreamRes.pause();
        res.once('drain', () => upstreamRes.resume());
      }
    });

    upstreamRes.on('end', () => {
      if (!res.writableEnded) {
        if (!headerFlushed && headerChunks.length > 0) {
          const fullHeader = Buffer.concat(headerChunks);
          patchIsoHeaderBufferInPlace(fullHeader, appOriginUrl);
          res.write(fullHeader);
        }
        res.end();
      }
    });

    upstreamRes.on('error', () => {
      if (!res.writableEnded) {
        res.end();
      }
    });
  });

  upstreamReq.on('error', () => {
    if (fallbackUrl && !res.headersSent) {
      streamMergedIsoFromUrl(
        fallbackUrl,
        null,
        req,
        res,
        downloadFilename,
        appOriginUrl,
        4
      );
    } else if (!res.headersSent) {
      res.status(502).send('Erreur de connexion au miroir ISO.');
    }
  });

  req.on('close', () => {
    upstreamReq.destroy();
  });
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  const PORT = 3000;

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', os: 'AetherOS 24.11 Hybrid', uptimeSec: Math.floor(process.uptime()) });
  });

  app.get('/aetheros', (req, res) => {
    const originUrl = getSafeOriginUrl(req);
    res.setHeader('Content-Type', 'text/x-shellscript; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="Activer-Bureau-AetherOS.sh"'
    );
    res.send(generateLiveAetherOsTransformScript(originUrl));
  });

  app.get('/api/download-bootable-iso', (req, res) => {
    const rawSlug = typeof req.query.slug === 'string' ? req.query.slug : 'aetheros-24.11';
    const safeSlug =
      rawSlug
        .toLowerCase()
        .replace(/[^a-z0-9.-]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^\.+|\.+$/g, '')
        .slice(0, 48) || 'aetheros-24.11';
    const downloadFilename = `${safeSlug}-bootable-pret-a-lemploi-x86_64.iso`;
    const originUrl = getSafeOriginUrl(req);

    streamMergedIsoFromUrl(
      PRIMARY_ISO_MIRROR,
      FALLBACK_ISO_MIRROR,
      req,
      res,
      downloadFilename,
      originUrl
    );
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AetherOS Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
