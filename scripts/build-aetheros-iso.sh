#!/usr/bin/env bash
# ==============================================================================
# AETHEROS 24.11 (CD-TECH) — COMPILATEUR D'ISO BOOTABLE COMPLET (SQUASHFS + XORRISO)
# Recompile une ISO Nobara 44 officielle en véritable ISO autonome AetherOS :
# - Injecte l'interface React compilée (dist/) + serveur local Python 3 (127.0.0.1:3411)
# - Injecte AetherOS nativement dans SquashFS / rootfs (Live USB + SSD Calamares)
# - Vérifie/installe Wine + associe .exe/.msi pour tous les utilisateurs
# - Configure MàJ sécurité auto (nobara-sync/dnf5), Ollama CORS + Lyra IA
# - Conserve le boot hybride UEFI + BIOS + Ventoy intact et patche efiboot.img
#
# Dépendances Ubuntu/Debian/WSL2 : sudo apt-get install -y squashfs-tools xorriso curl mtools
# Dépendances Fedora/Nobara     : sudo dnf install -y squashfs-tools xorriso curl mtools
# Usage : npm install && npm run build && sudo bash scripts/build-aetheros-iso.sh [CHEMIN_ISO]
# ==============================================================================
set -euo pipefail

if [ "$(id -u)" -ne 0 ]; then
  echo ">>> Élévation des privilèges (sudo) requise pour monter et reconstruire l'image..."
  exec sudo -E bash "$0" "$@"
fi

DEFAULT_NOBARA_URL="https://nobara-images.nobaraproject.org/Nobara-44-Desktop-2026-12-11.iso"
NOBARA_URL="${NOBARA_URL:-$DEFAULT_NOBARA_URL}"
INPUT_ISO="${1:-/tmp/nobara-source.iso}"
OUTPUT_ISO="${OUTPUT_ISO:-./AetherOS-24.11-Hybrid-x86_64.iso}"
WORK_DIR="$(mktemp -d /tmp/aetheros-build.XXXXXX)"
DISTRO_NAME="${DISTRO_NAME:-AetherOS 24.11 Hybrid}"
SHORT_NAME="AetherOS"
DIST_DIR="$(cd "$(dirname "$0")/.." && pwd)/dist"
TARGET_ROOT=""

if [ ! -f "$DIST_DIR/index.html" ]; then
  echo "Erreur : interface non compilée ($DIST_DIR/index.html absent). Lance d'abord : npm install && npm run build" >&2
  exit 1
fi

cleanup() {
  set +e
  if [ -n "${TARGET_ROOT:-}" ]; then
    for m in dev/pts dev proc sys run; do
      mountpoint -q "${TARGET_ROOT}/$m" 2>/dev/null && umount -lf "${TARGET_ROOT}/$m" || true
    done
  fi
  if mountpoint -q "$WORK_DIR/rootfs_mnt" 2>/dev/null; then
    umount -lf "$WORK_DIR/rootfs_mnt" || true
  fi
  if mountpoint -q "$WORK_DIR/efi_mnt" 2>/dev/null; then
    umount -lf "$WORK_DIR/efi_mnt" || true
  fi
  if grep -q " $WORK_DIR/" /proc/mounts 2>/dev/null; then
    echo "Montages encore actifs, dossier conservé : $WORK_DIR" >&2
  else
    rm -rf "$WORK_DIR"
  fi
}
trap cleanup EXIT

for cmd in xorriso unsquashfs mksquashfs curl python3; do
  if ! command -v "$cmd" >/dev/null 2>&1; then
    echo "Erreur : commande '$cmd' manquante." >&2
    echo "Ubuntu/Debian/WSL2 : sudo apt-get update && sudo apt-get install -y squashfs-tools xorriso curl python3 mtools" >&2
    echo "Fedora/Nobara      : sudo dnf install -y squashfs-tools xorriso curl python3 mtools" >&2
    exit 1
  fi
done

verify_iso9660() {
  local iso_file="$1"
  [ -f "$iso_file" ] || return 1
  python3 - "$iso_file" << 'EOFPY'
import sys
p = sys.argv[1]
try:
    with open(p, 'rb') as f:
        f.seek(16 * 2048 + 1)
        sig = f.read(5)
    sys.exit(0 if sig == b'CD001' else 1)
except Exception:
    sys.exit(1)
EOFPY
}

if ! verify_iso9660 "$INPUT_ISO"; then
  echo ">>> [1/6] Téléchargement de la base noyau Linux Nobara 44 (~8,3 Go)..."
  if ! curl -fL -C - --retry 3 -o "$INPUT_ISO" "$NOBARA_URL"; then
    echo ">>> Miroir par défaut inaccessible, recherche automatique de la dernière ISO Nobara..."
    DISCOVERED_URL="$(curl -fsSL https://nobaraproject.org/download.html | grep -oE 'https://[^"'\'' ]+Nobara-[0-9]+-(Official|Desktop)-[^"'\'' ]+\.iso' | head -n 1 || true)"
    if [ -n "$DISCOVERED_URL" ]; then
      curl -fL -C - --retry 3 -o "$INPUT_ISO" "$DISCOVERED_URL"
    else
      echo "Erreur : impossible de télécharger l'ISO source Nobara." >&2
      exit 1
    fi
  fi
  if ! verify_iso9660 "$INPUT_ISO"; then
    echo "Erreur : '$INPUT_ISO' n'est pas une image ISO-9660 valide (CD001 manquant)." >&2
    exit 1
  fi
else
  echo ">>> [1/6] ISO source valide détectée : $INPUT_ISO"
fi

echo ">>> [2/6] Extraction de LiveOS/squashfs.img et des menus GRUB/UEFI..."
ISO_DIR="$WORK_DIR/iso"
mkdir -p "$ISO_DIR"
xorriso -osirrox on -indev "$INPUT_ISO" \
  -extract /LiveOS "$ISO_DIR/LiveOS" \
  -extract /boot "$ISO_DIR/boot" \
  -extract /EFI "$ISO_DIR/EFI" 2>/dev/null || true
xorriso -osirrox on -indev "$INPUT_ISO" -extract /images/efiboot.img "$ISO_DIR/images/efiboot.img" 2>/dev/null || true
chmod -R u+w "$ISO_DIR"

SQUASH_PATH="$ISO_DIR/LiveOS/squashfs.img"
if [ ! -f "$SQUASH_PATH" ]; then
  echo "Erreur : /LiveOS/squashfs.img introuvable dans l'ISO source." >&2
  exit 1
fi

find "$ISO_DIR" -type f \( -name 'grub.cfg' -o -name 'BOOT.conf' \) -exec sed -i 's/set default="1"/set default="0"/g; /^[[:space:]]*menuentry/ { s/Start Nobara[^'\''"]*/Demarrer \/ Installer AetherOS 24.11/g; s/Nobara Linux/AetherOS 24.11/g; s/Nobara/AetherOS/g; }' {} + 2>/dev/null || true

if [ -f "$ISO_DIR/images/efiboot.img" ]; then
  mkdir -p "$WORK_DIR/efi_mnt"
  if mount -o loop,rw "$ISO_DIR/images/efiboot.img" "$WORK_DIR/efi_mnt" 2>/dev/null; then
    find "$WORK_DIR/efi_mnt" -type f \( -name 'grub.cfg' -o -name 'BOOT.conf' \) -exec sed -i 's/set default="1"/set default="0"/g; /^[[:space:]]*menuentry/ { s/Start Nobara[^'\''"]*/Demarrer \/ Installer AetherOS 24.11/g; s/Nobara Linux/AetherOS 24.11/g; s/Nobara/AetherOS/g; }' {} + 2>/dev/null || true
    umount "$WORK_DIR/efi_mnt" || true
  fi
fi

echo ">>> [3/6] Décompression du SquashFS (libération immédiate de l'espace temporaire)..."
SQ_ROOT="$WORK_DIR/squashfs-root"
unsquashfs -d "$SQ_ROOT" "$SQUASH_PATH"
rm -f "$SQUASH_PATH"

TARGET_ROOT="$SQ_ROOT"
ROOTFS_IMG=""
if [ -f "$SQ_ROOT/LiveOS/rootfs.img" ]; then
  ROOTFS_IMG="$SQ_ROOT/LiveOS/rootfs.img"
elif [ -f "$SQ_ROOT/LiveOS/ext3fs.img" ]; then
  ROOTFS_IMG="$SQ_ROOT/LiveOS/ext3fs.img"
fi

if [ -n "$ROOTFS_IMG" ]; then
  echo ">>> Montage de l'image rootfs interne ($(basename "$ROOTFS_IMG"))..."
  mkdir -p "$WORK_DIR/rootfs_mnt"
  mount -o loop,rw "$ROOTFS_IMG" "$WORK_DIR/rootfs_mnt"
  TARGET_ROOT="$WORK_DIR/rootfs_mnt"
fi

echo ">>> [4/6] Injection native d'AetherOS 24.11 dans le système (Live + SSD)..."
mkdir -p \
  "$TARGET_ROOT/usr/share/aetheros" \
  "$TARGET_ROOT/usr/share/wallpapers" \
  "$TARGET_ROOT/usr/local/bin" \
  "$TARGET_ROOT/etc/xdg/autostart" \
  "$TARGET_ROOT/etc/skel/.config/autostart" \
  "$TARGET_ROOT/etc/skel/Desktop" \
  "$TARGET_ROOT/usr/share/applications" \
  "$TARGET_ROOT/etc/systemd/system/timers.target.wants" \
  "$TARGET_ROOT/etc/systemd/system/ollama.service.d" \
  "$TARGET_ROOT/usr/share/sddm/themes/breeze"

cat > "$TARGET_ROOT/etc/os-release" << EOF
PRETTY_NAME="${DISTRO_NAME} (CD-Tech Hybrid · Lyra IA + Ollama)"
NAME="${SHORT_NAME}"
VERSION_ID="44"
VERSION="24.11 (CD-Tech Hybrid)"
ID=aetheros
ID_LIKE="nobara fedora"
HOME_URL="http://127.0.0.1:3411/index.html"
EOF
cp "$TARGET_ROOT/etc/os-release" "$TARGET_ROOT/usr/lib/os-release" 2>/dev/null || true
echo "aetheros" > "$TARGET_ROOT/etc/hostname"

cat > "$TARGET_ROOT/usr/share/wallpapers/aetheros.svg" << 'EOFSVG'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080"><rect width="1920" height="1080" fill="#060b1a"/><rect x="896" y="420" width="56" height="56" rx="8" fill="#00f0ff"/><rect x="964" y="420" width="56" height="56" rx="8" fill="#6366f1"/><rect x="896" y="488" width="56" height="56" rx="8" fill="#06b6d4"/><rect x="964" y="488" width="56" height="56" rx="8" fill="#d946ef"/><text x="960" y="605" fill="#f8fafc" font-family="sans-serif" font-size="38" font-weight="bold" text-anchor="middle">AetherOS propulsé par CD-Tech</text><text x="960" y="646" fill="#00f0ff" font-family="sans-serif" font-size="20" text-anchor="middle">Noyau Linux Hybride · Sécurité Auto Nobara · Lyra IA + Ollama · .exe/DX12</text></svg>
EOFSVG

for wp in "$TARGET_ROOT"/usr/share/wallpapers/Nobara*/contents/images/* "$TARGET_ROOT"/usr/share/wallpapers/Next/contents/images/* "$TARGET_ROOT"/usr/share/backgrounds/nobara*; do
  if [ -e "$wp" ]; then cp "$TARGET_ROOT/usr/share/wallpapers/aetheros.svg" "$wp" 2>/dev/null || true; fi
done

printf '[General]\nbackground=/usr/share/wallpapers/aetheros.svg\ntype=image\n' > "$TARGET_ROOT/usr/share/sddm/themes/breeze/theme.conf.user"
if [ -f "$TARGET_ROOT/etc/plasmalogin.conf" ]; then
  sed -i 's|^Image=.*|Image=file:///usr/share/wallpapers/aetheros.svg|' "$TARGET_ROOT/etc/plasmalogin.conf" || true
fi

cat > "$TARGET_ROOT/usr/local/bin/aetheros-desktop-server.py" << 'EOFPYSRV'
#!/usr/bin/env python3
import http.server, json, platform, shutil, socketserver, subprocess

WEB_ROOT = "/usr/share/aetheros"
PORT = 3411

LAUNCH_ALLOWLIST = {
    "calamares": [["pkexec", "calamares"], ["sudo", "-n", "calamares"], ["calamares"]],
    "terminal": [["konsole"], ["ptyxis"], ["gnome-terminal"], ["xterm"]],
    "brave": [["brave-browser"], ["brave"], ["firefox"]],
    "files": [["dolphin"], ["nautilus"], ["thunar"]],
    "settings": [["systemsettings"], ["gnome-control-center"]],
    "security": [["konsole", "-e", "sh", "-c", "sudo dnf5 upgrade -y --security || sudo nobara-sync cli; read -p 'Entree pour fermer...' _"]],
}

def read_mem_mb():
    info = {}
    try:
        with open("/proc/meminfo") as f:
            for line in f:
                k, v = line.split(":", 1)
                info[k] = int(v.strip().split()[0]) // 1024
    except Exception:
        pass
    total = info.get("MemTotal", 0)
    avail = info.get("MemAvailable", 0)
    return max(0, total - avail), total

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=WEB_ROOT, **kwargs)

    def log_message(self, fmt, *args):
        return

    def _send_json(self, code, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        req_path = self.path.split("?", 1)[0]
        if req_path == "/api/status":
            used_mb, total_mb = read_mem_mb()
            disk = shutil.disk_usage("/")
            ollama_up = subprocess.run(["pgrep", "-x", "ollama"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL).returncode == 0
            self._send_json(200, {
                "hostname": platform.node(),
                "kernel": platform.release(),
                "ramUsedMb": used_mb,
                "ramTotalMb": total_mb,
                "diskFreeGb": round(disk.free / (1024 ** 3), 1),
                "ollamaActive": ollama_up,
                "calamaresReady": shutil.which("calamares") is not None,
            })
            return
        super().do_GET()

    def do_POST(self):
        if self.path != "/api/launch":
            self._send_json(404, {"error": "Not found"})
            return
        ctype = (self.headers.get("Content-Type") or "").lower()
        origin = self.headers.get("Origin")
        if origin and origin not in ("http://127.0.0.1:3411", "http://localhost:3411"):
            self._send_json(403, {"ok": False, "error": "Forbidden origin"})
            return
        if self.headers.get("Host") not in ("127.0.0.1:3411", "localhost:3411") or not ctype.startswith("application/json"):
            self._send_json(403, {"ok": False, "error": "Forbidden"})
            return
        length = min(4096, int(self.headers.get("Content-Length", "0") or 0))
        raw = self.rfile.read(length).decode("utf-8", errors="ignore")
        try:
            target = str(json.loads(raw).get("target", ""))
        except Exception:
            target = ""
        candidates = LAUNCH_ALLOWLIST.get(target)
        if not candidates:
            self._send_json(400, {"ok": False, "error": "Target not allowed"})
            return
        for cmd in candidates:
            if shutil.which(cmd[0]):
                subprocess.Popen(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
                self._send_json(200, {"ok": True, "launched": cmd[0]})
                return
        self._send_json(404, {"ok": False, "error": "Application non installée sur ce système"})

class Server(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True

if __name__ == "__main__":
    Server(("127.0.0.1", PORT), Handler).serve_forever()
EOFPYSRV
chmod +x "$TARGET_ROOT/usr/local/bin/aetheros-desktop-server.py"

cp -r "$DIST_DIR/." "$TARGET_ROOT/usr/share/aetheros/"
chmod -R a+rX "$TARGET_ROOT/usr/share/aetheros"

cat > "$TARGET_ROOT/usr/local/bin/aetheros-open.sh" << 'EOFOPEN'
#!/bin/sh
U="${1:-http://127.0.0.1:3411/index.html}"
[ -n "${WAYLAND_DISPLAY:-}" ] && export MOZ_ENABLE_WAYLAND=1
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

cat > "$TARGET_ROOT/usr/local/bin/aetheros-autostart.sh" << 'EOFSTART'
#!/bin/sh
if ! pgrep -f "aetheros-desktop-server.py" >/dev/null 2>&1; then
  nohup python3 /usr/local/bin/aetheros-desktop-server.py >/dev/null 2>&1 &
fi
command -v ollama >/dev/null 2>&1 && (pgrep -x ollama >/dev/null 2>&1 || OLLAMA_ORIGINS="http://127.0.0.1:3411" nohup ollama serve >/dev/null 2>&1 &)
lookandfeeltool -a org.kde.breezedark.desktop 2>/dev/null || plasma-apply-lookandfeel -a org.kde.breezedark.desktop 2>/dev/null || true
plasma-apply-wallpaperimage /usr/share/wallpapers/aetheros.svg 2>/dev/null || true
xdg-mime default aetheros-win32-runner.desktop application/x-ms-dos-executable application/x-msi application/x-msdownload 2>/dev/null || true
sleep 2
pgrep -f "aetheros-open" >/dev/null 2>&1 || nohup /usr/local/bin/aetheros-open.sh "http://127.0.0.1:3411/index.html" >/dev/null 2>&1 &
EOFSTART

cat > "$TARGET_ROOT/usr/local/bin/aetheros-autoupdate.sh" << 'EOFUPD'
#!/bin/sh
command -v nobara-sync >/dev/null 2>&1 && nobara-sync cli >/var/log/aetheros-update.log 2>&1 || dnf5 upgrade -y --security >/var/log/aetheros-update.log 2>&1 || true
command -v ollama >/dev/null 2>&1 && ollama pull llama3.2 >/dev/null 2>&1 || true
EOFUPD
chmod +x "$TARGET_ROOT/usr/local/bin/aetheros-"*.sh

printf '[Service]\nEnvironment="OLLAMA_ORIGINS=http://127.0.0.1:3411"\n' > "$TARGET_ROOT/etc/systemd/system/ollama.service.d/aetheros-cors.conf"
printf '[Unit]\nDescription=AetherOS Auto-Security\nAfter=network-online.target\n[Service]\nType=oneshot\nExecStart=/usr/local/bin/aetheros-autoupdate.sh\n' > "$TARGET_ROOT/etc/systemd/system/aetheros-autoupdate.service"
printf '[Unit]\nDescription=Daily AetherOS Security & Lyra AI Update\n[Timer]\nOnCalendar=daily\nPersistent=true\n[Install]\nWantedBy=timers.target\n' > "$TARGET_ROOT/etc/systemd/system/aetheros-autoupdate.timer"
ln -sf /etc/systemd/system/aetheros-autoupdate.timer "$TARGET_ROOT/etc/systemd/system/timers.target.wants/aetheros-autoupdate.timer"

printf '[Desktop Entry]\nType=Application\nName=AetherOS Win32 (.exe)\nExec=wine start /unix %%f\nMimeType=application/x-ms-dos-executable;application/x-msdownload;application/vnd.microsoft.portable-executable;application/x-msi;application/x-ms-ne-executable;\n' > "$TARGET_ROOT/usr/share/applications/aetheros-win32-runner.desktop"
printf '[Desktop Entry]\nType=Application\nName=AetherOS 24.11 (CD-Tech)\nExec=/usr/local/bin/aetheros-autostart.sh\nX-KDE-autostart-after=panel\n' > "$TARGET_ROOT/etc/xdg/autostart/aetheros.desktop"
cp "$TARGET_ROOT/etc/xdg/autostart/aetheros.desktop" "$TARGET_ROOT/etc/skel/.config/autostart/aetheros.desktop"
cp "$TARGET_ROOT/etc/xdg/autostart/aetheros.desktop" "$TARGET_ROOT/etc/skel/Desktop/AetherOS.desktop"
chmod +x "$TARGET_ROOT/etc/skel/Desktop/AetherOS.desktop"
rm -f "$TARGET_ROOT"/etc/xdg/autostart/*nobara* "$TARGET_ROOT/etc/xdg/autostart/org.kde.plasma-welcome.desktop" || true

if [ -d "$TARGET_ROOT/home/liveuser" ]; then
  mkdir -p "$TARGET_ROOT/home/liveuser/.config/autostart" "$TARGET_ROOT/home/liveuser/Desktop"
  rm -f "$TARGET_ROOT/home/liveuser/.config/autostart/calamares.desktop" || true
  cp "$TARGET_ROOT/etc/xdg/autostart/aetheros.desktop" "$TARGET_ROOT/home/liveuser/.config/autostart/aetheros.desktop"
  cp "$TARGET_ROOT/etc/xdg/autostart/aetheros.desktop" "$TARGET_ROOT/home/liveuser/Desktop/AetherOS.desktop"
  chmod +x "$TARGET_ROOT/home/liveuser/Desktop/AetherOS.desktop"
  chown -R --reference="$TARGET_ROOT/home/liveuser" "$TARGET_ROOT/home/liveuser/.config/autostart" "$TARGET_ROOT/home/liveuser/Desktop" || true
fi

for CD in "$TARGET_ROOT/etc/calamares" "$TARGET_ROOT/usr/share/calamares"; do
  for BD in "$CD"/branding/nobara*/branding.desc; do
    if [ -f "$BD" ]; then
      sed -i 's/Nobara Linux/AetherOS/g; s/Nobara/AetherOS/g; s/#292F34/#040710/g; s/#760da6/#00f0ff/g; s|/usr/share/calamares/branding/nobara_branding/nobara-logo.png|/usr/share/wallpapers/aetheros.svg|g' "$BD" || true
    fi
  done
done

if [ -f "$TARGET_ROOT/etc/default/grub" ]; then
  if grep -q '^GRUB_DISTRIBUTOR=' "$TARGET_ROOT/etc/default/grub"; then
    sed -i 's/^GRUB_DISTRIBUTOR=.*/GRUB_DISTRIBUTOR="AetherOS 24.11"/' "$TARGET_ROOT/etc/default/grub" || true
  else
    echo 'GRUB_DISTRIBUTOR="AetherOS 24.11"' >> "$TARGET_ROOT/etc/default/grub"
  fi
fi

echo ">>> Vérification de Wine (programmes Windows)..."
if [ ! -x "$TARGET_ROOT/usr/bin/wine" ]; then
  mount --bind /dev "$TARGET_ROOT/dev"; mount --make-private "$TARGET_ROOT/dev"
  mount --bind /dev/pts "$TARGET_ROOT/dev/pts"
  mount -t proc proc "$TARGET_ROOT/proc"
  mount -t sysfs sys "$TARGET_ROOT/sys"
  mount -t tmpfs tmpfs "$TARGET_ROOT/run"
  mv "$TARGET_ROOT/etc/resolv.conf" "$WORK_DIR/resolv.orig" 2>/dev/null || true
  cp -L /etc/resolv.conf "$TARGET_ROOT/etc/resolv.conf"
  chroot "$TARGET_ROOT" dnf install -y wine
  chroot "$TARGET_ROOT" dnf install -y winetricks || true
  chroot "$TARGET_ROOT" dnf clean all
  rm -f "$TARGET_ROOT/etc/resolv.conf"
  mv "$WORK_DIR/resolv.orig" "$TARGET_ROOT/etc/resolv.conf" 2>/dev/null || true
  for m in dev/pts dev proc sys run; do umount -lf "$TARGET_ROOT/$m"; done
fi
if [ ! -x "$TARGET_ROOT/usr/bin/wine" ]; then
  echo "Erreur : Wine absent de l'image." >&2
  exit 1
fi

MIMEAPPS="$TARGET_ROOT/etc/xdg/mimeapps.list"
grep -qs '^\[Default Applications\]' "$MIMEAPPS" 2>/dev/null || printf '[Default Applications]\n' >> "$MIMEAPPS"
for type in application/x-ms-dos-executable application/x-msdownload application/vnd.microsoft.portable-executable application/x-msi application/x-ms-ne-executable; do
  sed -i "\|^$type=|d" "$MIMEAPPS"
  sed -i "/^\[Default Applications\]/a $type=aetheros-win32-runner.desktop" "$MIMEAPPS"
done
mkdir -p "$TARGET_ROOT/etc/skel/.config"
cp "$MIMEAPPS" "$TARGET_ROOT/etc/skel/.config/mimeapps.list" 2>/dev/null || true
if [ -d "$TARGET_ROOT/home/liveuser" ]; then
  mkdir -p "$TARGET_ROOT/home/liveuser/.config"
  cp "$MIMEAPPS" "$TARGET_ROOT/home/liveuser/.config/mimeapps.list" 2>/dev/null || true
  chown --reference="$TARGET_ROOT/home/liveuser" "$TARGET_ROOT/home/liveuser/.config/mimeapps.list" || true
fi

if [ -n "$ROOTFS_IMG" ]; then
  umount "$WORK_DIR/rootfs_mnt"
fi
TARGET_ROOT=""

echo ">>> [5/6] Recompression du SquashFS (zstd)..."
if mksquashfs -help 2>&1 | grep -q 'Xcompression-level'; then
  mksquashfs "$SQ_ROOT" "$SQUASH_PATH" -comp zstd -Xcompression-level 3 -noappend
else
  mksquashfs "$SQ_ROOT" "$SQUASH_PATH" -comp zstd -noappend
fi
rm -rf "$SQ_ROOT"

echo ">>> [6/6] Reconstruction de l'ISO bootable hybride UEFI/BIOS (replay fidèle Ventoy/Rufus)..."
XORRISO_MAPS=(-map "$SQUASH_PATH" /LiveOS/squashfs.img)
if [ -d "$ISO_DIR/boot" ]; then XORRISO_MAPS+=(-map "$ISO_DIR/boot" /boot); fi
if [ -d "$ISO_DIR/EFI" ]; then XORRISO_MAPS+=(-map "$ISO_DIR/EFI" /EFI); fi
if [ -f "$ISO_DIR/images/efiboot.img" ]; then XORRISO_MAPS+=(-map "$ISO_DIR/images/efiboot.img" /images/efiboot.img); fi

rm -f "$OUTPUT_ISO"
xorriso -indev "$INPUT_ISO" \
  -boot_image any replay \
  "${XORRISO_MAPS[@]}" \
  -outdev "$OUTPUT_ISO"

ls -lh "$OUTPUT_ISO"
sha256sum "$OUTPUT_ISO" | tee "${OUTPUT_ISO}.sha256"
if [ -n "${SUDO_UID:-}" ] && [ -n "${SUDO_GID:-}" ]; then
  chown "${SUDO_UID}:${SUDO_GID}" "$OUTPUT_ISO" "${OUTPUT_ISO}.sha256" || true
fi
echo "✅ ISO AetherOS 24.11 compilée et prête pour Ventoy/Rufus : $OUTPUT_ISO"
