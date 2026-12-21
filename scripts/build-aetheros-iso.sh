#!/usr/bin/env bash
# ==============================================================================
# AETHEROS 24.11 (CD-TECH) — COMPILATEUR D'OS AUTONOME COMPLET (SQUASHFS + XORRISO)
# Transforme Nobara 44 en système d'exploitation AetherOS à part entière :
# - Plymouth Boot Splash natif ("AetherOS") + Watermark UEFI BGRT + SDDM dédié
# - Thème natif KDE Plasma "AetherOS CyberGlass" + Session Wayland/X11 dédiée
# - Interface React complète (dist/) + Démon Système Python 3 (127.0.0.1:3411) :
#   télémétrie matérielle réelle, terminal Bash réel, explorateur $HOME réel,
#   contrôle Wi-Fi/BT/Audio/Luminosité, lancement .exe Wine & installateur Calamares
# - Wine + Winetricks + ClamAV + brightnessctl + association double-clic .exe/.msi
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

echo ">>> [4/6] Injection native d'AetherOS 24.11 (Identité, Plymouth, KDE CyberGlass, Démon & Apps)..."
mkdir -p \
  "$TARGET_ROOT/usr/share/aetheros" \
  "$TARGET_ROOT/usr/share/wallpapers" \
  "$TARGET_ROOT/usr/local/bin" \
  "$TARGET_ROOT/etc/xdg/autostart" \
  "$TARGET_ROOT/etc/skel/.config/autostart" \
  "$TARGET_ROOT/etc/skel/Desktop" \
  "$TARGET_ROOT/usr/share/applications" \
  "$TARGET_ROOT/usr/share/xsessions" \
  "$TARGET_ROOT/usr/share/wayland-sessions" \
  "$TARGET_ROOT/etc/sddm.conf.d" \
  "$TARGET_ROOT/usr/share/sddm/themes/breeze" \
  "$TARGET_ROOT/usr/share/plymouth/themes/aetheros" \
  "$TARGET_ROOT/etc/plymouth" \
  "$TARGET_ROOT/usr/share/color-schemes" \
  "$TARGET_ROOT/usr/share/plasma/look-and-feel/org.aetheros.cyberglass.desktop/contents" \
  "$TARGET_ROOT/etc/systemd/system/timers.target.wants" \
  "$TARGET_ROOT/etc/systemd/system/ollama.service.d"

cat > "$TARGET_ROOT/etc/os-release" << EOF
PRETTY_NAME="${DISTRO_NAME} (CD-Tech Hybrid · Lyra IA + Win32)"
NAME="${SHORT_NAME}"
VERSION_ID="44"
VERSION="24.11 (CD-Tech CyberGlass)"
ID=aetheros
ID_LIKE="nobara fedora"
HOME_URL="http://127.0.0.1:3411/index.html"
EOF
cp "$TARGET_ROOT/etc/os-release" "$TARGET_ROOT/usr/lib/os-release" 2>/dev/null || true
echo "aetheros" > "$TARGET_ROOT/etc/hostname"

cat > "$TARGET_ROOT/usr/share/wallpapers/aetheros.svg" << 'EOFSVG'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080"><defs><radialGradient id="bg" cx="30%" cy="25%" r="85%"><stop offset="0%" stop-color="#0a2540"/><stop offset="55%" stop-color="#070b1a"/><stop offset="100%" stop-color="#18051e"/></radialGradient></defs><rect width="1920" height="1080" fill="url(#bg)"/><rect x="896" y="420" width="56" height="56" rx="8" fill="#00f0ff"/><rect x="964" y="420" width="56" height="56" rx="8" fill="#6366f1"/><rect x="896" y="488" width="56" height="56" rx="8" fill="#06b6d4"/><rect x="964" y="488" width="56" height="56" rx="8" fill="#d946ef"/><text x="960" y="605" fill="#f8fafc" font-family="sans-serif" font-size="38" font-weight="bold" text-anchor="middle">AetherOS propulsé par CD-Tech</text><text x="960" y="646" fill="#00f0ff" font-family="sans-serif" font-size="20" text-anchor="middle">OS Hybride Linux &amp; Windows (.exe) · Lyra IA · Défense ClamAV</text></svg>
EOFSVG

# Generate native 256x256 PNG brand logo (for Plymouth BGRT splash, SDDM & Calamares) using Python stdlib only
python3 - "$TARGET_ROOT/usr/share/aetheros/aetheros-logo.png" << 'EOFLOGO'
import struct, sys, zlib

W, H = 256, 256
raw = bytearray()
for y in range(H):
    raw.append(0)
    for x in range(W):
        r, g, b, a = 0, 0, 0, 0
        # 4 rounded neon quadrants representing AetherOS hybrid core
        if 48 <= x < 120 and 48 <= y < 120:
            r, g, b, a = 0, 240, 255, 255
        elif 136 <= x < 208 and 48 <= y < 120:
            r, g, b, a = 99, 102, 241, 255
        elif 48 <= x < 120 and 136 <= y < 208:
            r, g, b, a = 6, 182, 212, 255
        elif 136 <= x < 208 and 136 <= y < 208:
            r, g, b, a = 217, 70, 239, 255
        raw.extend((r, g, b, a))

def chunk(tag, data):
    return struct.pack('>I', len(data)) + tag + data + struct.pack('>I', zlib.crc32(tag + data) & 0xffffffff)

png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', W, H, 8, 6, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(bytes(raw), 9)) + chunk(b'IEND', b'')
with open(sys.argv[1], 'wb') as f:
    f.write(png)
EOFLOGO

# Plymouth Boot Splash ("aetheros" theme + BGRT/spinner watermark replacement)
cat > "$TARGET_ROOT/usr/share/plymouth/themes/aetheros/aetheros.plymouth" << 'EOFPLY'
[Plymouth Theme]
Name=AetherOS CyberGlass
Description=AetherOS 24.11 Hybrid Boot Splash (CD-Tech)
ModuleName=script

[script]
ImageDir=/usr/share/plymouth/themes/aetheros
ScriptFile=/usr/share/plymouth/themes/aetheros/aetheros.script
EOFPLY

cp "$TARGET_ROOT/usr/share/aetheros/aetheros-logo.png" "$TARGET_ROOT/usr/share/plymouth/themes/aetheros/logo.png"
cat > "$TARGET_ROOT/usr/share/plymouth/themes/aetheros/aetheros.script" << 'EOFPLYSCR'
Window.SetBackgroundTopColor(0.02, 0.03, 0.08);
Window.SetBackgroundBottomColor(0.05, 0.02, 0.10);
logo.image = Image("logo.png");
logo.sprite = Sprite(logo.image);
logo.sprite.SetX(Window.GetWidth() / 2 - logo.image.GetWidth() / 2);
logo.sprite.SetY(Window.GetHeight() / 2 - logo.image.GetHeight() / 2 - 20);
EOFPLYSCR

printf '[Daemon]\nTheme=aetheros\nShowDelay=0\n' > "$TARGET_ROOT/etc/plymouth/plymouthd.conf"
for wm in "$TARGET_ROOT/usr/share/plymouth/themes/spinner/watermark.png" "$TARGET_ROOT/usr/share/plymouth/themes/bgrt/bgrt-fallback.png"; do
  if [ -d "$(dirname "$wm")" ]; then
    cp "$TARGET_ROOT/usr/share/aetheros/aetheros-logo.png" "$wm" 2>/dev/null || true
  fi
done

for wp in "$TARGET_ROOT"/usr/share/wallpapers/Nobara*/contents/images/* "$TARGET_ROOT"/usr/share/wallpapers/Next/contents/images/* "$TARGET_ROOT"/usr/share/backgrounds/nobara*; do
  if [ -e "$wp" ]; then cp "$TARGET_ROOT/usr/share/wallpapers/aetheros.svg" "$wp" 2>/dev/null || true; fi
done

printf '[General]\nbackground=/usr/share/wallpapers/aetheros.svg\ntype=image\n' > "$TARGET_ROOT/usr/share/sddm/themes/breeze/theme.conf.user"
if [ -f "$TARGET_ROOT/etc/plasmalogin.conf" ]; then
  sed -i 's|^Image=.*|Image=file:///usr/share/wallpapers/aetheros.svg|' "$TARGET_ROOT/etc/plasmalogin.conf" || true
fi

# Native KDE Plasma CyberGlass Color Scheme & Look-and-Feel Package
cat > "$TARGET_ROOT/usr/share/color-schemes/AetherOSCyberGlass.colors" << 'EOFCOLORS'
[ColorEffects:Disabled]
Color=15,23,42
ColorAmount=0.4
ColorEffect=3

[Colors:Button]
BackgroundAlternate=12,20,40
BackgroundNormal=15,23,42
DecorationFocus=0,240,255
DecorationHover=217,70,239
ForegroundActive=0,240,255
ForegroundInactive=148,163,184
ForegroundNormal=248,250,252

[Colors:Selection]
BackgroundAlternate=8,145,178
BackgroundNormal=0,180,216
DecorationFocus=0,240,255
DecorationHover=217,70,239
ForegroundNormal=4,7,16

[Colors:View]
BackgroundAlternate=10,16,32
BackgroundNormal=6,11,26
DecorationFocus=0,240,255
DecorationHover=217,70,239
ForegroundActive=0,240,255
ForegroundInactive=148,163,184
ForegroundLink=56,189,248
ForegroundNormal=248,250,252

[Colors:Window]
BackgroundAlternate=12,20,40
BackgroundNormal=8,13,28
DecorationFocus=0,240,255
DecorationHover=217,70,239
ForegroundActive=0,240,255
ForegroundInactive=148,163,184
ForegroundNormal=248,250,252

[Colors:Header]
BackgroundAlternate=6,9,19
BackgroundNormal=6,9,19
ForegroundNormal=248,250,252

[General]
ColorScheme=AetherOSCyberGlass
Name=AetherOS CyberGlass
shadeSortColumn=true

[WM]
activeBackground=6,9,19
activeBlend=0,240,255
activeForeground=248,250,252
inactiveBackground=10,15,30
inactiveBlend=71,85,105
inactiveForeground=148,163,184
EOFCOLORS

cat > "$TARGET_ROOT/usr/share/plasma/look-and-feel/org.aetheros.cyberglass.desktop/metadata.json" << 'EOFLNFMETA'
{
  "KPackageStructure": "Plasma/LookAndFeel",
  "KPlugin": {
    "Id": "org.aetheros.cyberglass.desktop",
    "Name": "AetherOS CyberGlass",
    "Description": "Thème système natif AetherOS 24.11 (CD-Tech)",
    "Version": "24.11",
    "License": "GPLv3+"
  }
}
EOFLNFMETA

cat > "$TARGET_ROOT/usr/share/plasma/look-and-feel/org.aetheros.cyberglass.desktop/contents/defaults" << 'EOFLNFDEF'
[kdeglobals][General]
ColorScheme=AetherOSCyberGlass
Name=AetherOS CyberGlass

[kdeglobals][KDE]
LookAndFeelPackage=org.aetheros.cyberglass.desktop

[plasmarc][Theme]
name=breeze-dark

[Wallpaper]
defaultWallpaperTheme=AetherOS
Image=file:///usr/share/wallpapers/aetheros.svg
EOFLNFDEF

mkdir -p "$TARGET_ROOT/etc/skel/.config"
cat > "$TARGET_ROOT/etc/skel/.config/kdeglobals" << 'EOFKDEG'
[General]
ColorScheme=AetherOSCyberGlass
Name=AetherOS CyberGlass

[KDE]
LookAndFeelPackage=org.aetheros.cyberglass.desktop
SingleClick=false
EOFKDEG

cat > "$TARGET_ROOT/etc/skel/.config/plasmarc" << 'EOFPLASMARC'
[Theme]
name=breeze-dark
EOFPLASMARC

cat > "$TARGET_ROOT/etc/skel/.config/kwinrc" << 'EOFKWINRC'
[Plugins]
blurEnabled=true
contrastEnabled=true

[Windows]
Placement=Centered
EOFKWINRC

# Local System Daemon & Real Linux Hardware / FS / Terminal Bridge
cat > "$TARGET_ROOT/usr/local/bin/aetheros-desktop-server.py" << 'EOFPYSRV'
#!/usr/bin/env python3
import http.server, json, os, platform, pwd, shutil, socketserver, subprocess, time, urllib.parse

WEB_ROOT = "/usr/share/aetheros"
PORT = 3411

LAUNCH_ALLOWLIST = {
    "calamares": [["pkexec", "calamares"], ["sudo", "-n", "calamares"], ["calamares"]],
    "terminal": [["konsole"], ["ptyxis"], ["gnome-terminal"], ["xterm"]],
    "brave": [["brave-browser"], ["brave"], ["firefox"]],
    "files": [["dolphin"], ["nautilus"], ["thunar"]],
    "settings": [["systemsettings"], ["gnome-control-center"]],
    "security": [["konsole", "-e", "sh", "-c", "sudo dnf5 upgrade -y --security || sudo nobara-sync cli; read -p 'Entree pour fermer...' _"]],
    "clamscan": [["konsole", "-e", "sh", "-c", "clamscan -r --bell -i \"$HOME\" || echo 'ClamAV termine'; read -p 'Entree pour fermer...' _"]],
    "install_lyra": [["konsole", "-e", "sh", "-c", "/usr/local/bin/aetheros-install-lyra-ai.sh; read -p 'Entree pour fermer...' _"]],
    "win32_setup": [["konsole", "-e", "sh", "-c", "/usr/local/bin/aetheros-win32-launch.sh --setup; read -p 'Entree pour fermer...' _"], ["xterm", "-e", "/usr/local/bin/aetheros-win32-launch.sh --setup"]],
    "win32_reset": [["konsole", "-e", "sh", "-c", "/usr/local/bin/aetheros-win32-launch.sh --reset; read -p 'Entree pour fermer...' _"]],
    "win32_cfg": [["/usr/local/bin/aetheros-win32-launch.sh", "--winecfg"]],
    "win32_kill": [["/usr/local/bin/aetheros-win32-launch.sh", "--kill"]],
    "win32_log": [["konsole", "-e", "sh", "-c", "tail -n 80 \"$HOME/.local/state/aetheros-wine.log\" 2>/dev/null || echo 'Aucun journal Wine disponible.'; read -p 'Entree pour fermer...' _"]],
}

def get_home_dir():
    return os.path.realpath(os.environ.get("HOME") or pwd.getpwuid(os.getuid()).pw_dir)

def is_within_home(candidate):
    home = get_home_dir()
    real = os.path.realpath(candidate)
    return real == home or real.startswith(home + os.sep)

def run_quick(cmd, timeout=2.5):
    try:
        res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True, timeout=timeout)
        return res.returncode, res.stdout.strip()
    except Exception:
        return 1, ""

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

def read_cpu_info():
    model = platform.processor() or "x86_64"
    cores = os.cpu_count() or 1
    try:
        with open("/proc/cpuinfo") as f:
            for line in f:
                if line.startswith("model name"):
                    model = line.split(":", 1)[1].strip()
                    break
    except Exception:
        pass
    try:
        load1 = os.getloadavg()[0]
        load_pct = min(100, int(round((load1 / max(1, cores)) * 100)))
    except Exception:
        load_pct = 0
    return model, cores, load_pct

def read_gpu_name():
    if shutil.which("lspci"):
        rc, out = run_quick(["lspci"])
        if rc == 0:
            for line in out.splitlines():
                if "VGA compatible controller" in line or "3D controller" in line:
                    return line.split(":", 2)[-1].strip()
    return "GPU Détecté (DRM/Mesa)"

def read_network_and_hw():
    wifi_on, ssid = False, ""
    if shutil.which("nmcli"):
        rc, radio = run_quick(["nmcli", "radio", "wifi"])
        wifi_on = (rc == 0 and radio.lower() == "enabled")
        if wifi_on:
            rc2, active = run_quick(["nmcli", "-t", "-f", "ACTIVE,SSID", "dev", "wifi"])
            for ln in active.splitlines():
                if ln.startswith("yes:"):
                    ssid = ln.split(":", 1)[1]
                    break
    bt_on = False
    if shutil.which("bluetoothctl"):
        rc, out = run_quick(["bluetoothctl", "show"])
        bt_on = (rc == 0 and "Powered: yes" in out)
    vol, muted = 78, False
    if shutil.which("wpctl"):
        rc, out = run_quick(["wpctl", "get-volume", "@DEFAULT_AUDIO_SINK@"])
        if rc == 0 and "Volume:" in out:
            muted = "[MUTED]" in out
            try:
                vol = int(round(float(out.split("Volume:")[1].strip().split()[0]) * 100))
            except Exception:
                pass
    brightness = 100
    if shutil.which("brightnessctl"):
        rc, cur = run_quick(["brightnessctl", "g"])
        rc2, mx = run_quick(["brightnessctl", "m"])
        if rc == 0 and rc2 == 0 and cur.isdigit() and mx.isdigit() and int(mx) > 0:
            brightness = max(10, min(100, int(round(int(cur) * 100 / int(mx)))))
    return {
        "wifiEnabled": wifi_on,
        "wifiSsid": ssid or ("Connecté" if wifi_on else "Désactivé"),
        "bluetoothEnabled": bt_on,
        "volume": max(0, min(100, vol)),
        "isMuted": muted,
        "brightness": brightness,
    }

def collect_telemetry():
    used_mb, total_mb = read_mem_mb()
    cpu_model, cpu_cores, cpu_load = read_cpu_info()
    disk = shutil.disk_usage("/")
    ollama_up = subprocess.run(["pgrep", "-x", "ollama"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL).returncode == 0
    hw = read_network_and_hw()
    wine_prefix = os.path.join(get_home_dir(), ".aetheros-wine")
    return {
        "hostname": platform.node(),
        "user": pwd.getpwuid(os.getuid()).pw_name,
        "homeDir": get_home_dir(),
        "kernel": platform.release(),
        "cpuModel": cpu_model,
        "cpuCores": cpu_cores,
        "cpuLoadPct": cpu_load,
        "gpuName": read_gpu_name(),
        "ramUsedMb": used_mb,
        "ramTotalMb": total_mb,
        "diskTotalGb": round(disk.total / (1024 ** 3), 1),
        "diskFreeGb": round(disk.free / (1024 ** 3), 1),
        "ollamaActive": ollama_up,
        "ollamaInstalled": shutil.which("ollama") is not None,
        "wineReady": shutil.which("wine") is not None,
        "winetricksReady": shutil.which("winetricks") is not None,
        "dxvkReady": os.path.exists("/usr/bin/setup_dxvk") or os.path.exists("/usr/share/dxvk") or shutil.which("vulkaninfo") is not None,
        "win32PrefixInitialized": os.path.exists(os.path.join(wine_prefix, ".aetheros-base-ok")),
        "win32PrefixReady": os.path.exists(os.path.join(wine_prefix, ".aetheros-ready")),
        "clamavReady": shutil.which("clamscan") is not None,
        "calamaresReady": shutil.which("calamares") is not None,
        "uptimeSec": int(float(open("/proc/uptime").read().split()[0])) if os.path.exists("/proc/uptime") else 0,
        **hw,
    }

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

    def _check_csrf(self):
        ctype = (self.headers.get("Content-Type") or "").lower()
        origin = self.headers.get("Origin")
        if origin and origin not in ("http://127.0.0.1:3411", "http://localhost:3411"):
            self._send_json(403, {"ok": False, "error": "Forbidden origin"})
            return False
        if self.headers.get("Host") not in ("127.0.0.1:3411", "localhost:3411") or not ctype.startswith("application/json"):
            self._send_json(403, {"ok": False, "error": "Forbidden"})
            return False
        return True

    def _read_json(self):
        length = min(65536, int(self.headers.get("Content-Length", "0") or 0))
        raw = self.rfile.read(length).decode("utf-8", errors="ignore")
        return json.loads(raw) if raw.strip() else {}

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        req_path = parsed.path
        if req_path in ("/api/status", "/api/system/telemetry"):
            self._send_json(200, collect_telemetry())
            return
        if req_path == "/api/fs/list":
            qs = urllib.parse.parse_qs(parsed.query)
            req_dir = qs.get("path", [get_home_dir()])[0]
            if not is_within_home(req_dir) or not os.path.isdir(req_dir):
                req_dir = get_home_dir()
            real_dir = os.path.realpath(req_dir)
            items = []
            try:
                for entry in sorted(os.scandir(real_dir), key=lambda e: (not e.is_dir(), e.name.lower())):
                    if entry.name.startswith("."):
                        continue
                    try:
                        st = entry.stat(follow_symlinks=False)
                        ext = os.path.splitext(entry.name)[1].lstrip(".").lower()
                        items.append({
                            "name": entry.name,
                            "path": os.path.join(real_dir, entry.name),
                            "isDir": entry.is_dir(),
                            "sizeBytes": 0 if entry.is_dir() else st.st_size,
                            "mtime": int(st.st_mtime),
                            "ext": ext,
                        })
                    except Exception:
                        continue
            except Exception as exc:
                self._send_json(500, {"ok": False, "error": str(exc)})
                return
            self._send_json(200, {"ok": True, "homeDir": get_home_dir(), "path": real_dir, "items": items[:300]})
            return
        super().do_GET()

    def do_POST(self):
        if not self._check_csrf():
            return
        try:
            data = self._read_json()
        except Exception:
            self._send_json(400, {"ok": False, "error": "Invalid JSON"})
            return

        if self.path == "/api/launch":
            target = str(data.get("target", ""))
            if target == "wine_exe":
                exe_path = str(data.get("path", ""))
                real_exe = os.path.realpath(exe_path) if exe_path else ""
                ext = os.path.splitext(real_exe)[1].lower()
                if not real_exe or not is_within_home(real_exe) or not os.path.isfile(real_exe) or ext not in (".exe", ".msi", ".bat", ".cmd", ".reg"):
                    self._send_json(403, {"ok": False, "error": "Chemin ou extension Win32 (.exe/.msi/.bat) non autorisé"})
                    return
                if not shutil.which("wine"):
                    self._send_json(404, {"ok": False, "error": "Wine introuvable"})
                    return
                launcher = "/usr/local/bin/aetheros-win32-launch.sh"
                cmd = [launcher, real_exe] if os.path.exists(launcher) else ["wine", "start", "/unix", real_exe]
                subprocess.Popen(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
                self._send_json(200, {"ok": True, "launched": "win32", "path": real_exe})
                return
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
            return

        if self.path == "/api/hardware/control":
            kind = str(data.get("kind", ""))
            val = data.get("value")
            if kind == "wifi" and shutil.which("nmcli"):
                subprocess.run(["nmcli", "radio", "wifi", "on" if bool(val) else "off"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
                self._send_json(200, {"ok": True})
                return
            if kind == "bluetooth" and shutil.which("bluetoothctl"):
                subprocess.run(["bluetoothctl", "power", "on" if bool(val) else "off"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
                self._send_json(200, {"ok": True})
                return
            if kind == "volume" and shutil.which("wpctl"):
                pct = max(0, min(100, int(val)))
                subprocess.run(["wpctl", "set-volume", "@DEFAULT_AUDIO_SINK@", f"{pct}%"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
                self._send_json(200, {"ok": True})
                return
            if kind == "mute" and shutil.which("wpctl"):
                subprocess.run(["wpctl", "set-mute", "@DEFAULT_AUDIO_SINK@", "1" if bool(val) else "0"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
                self._send_json(200, {"ok": True})
                return
            if kind == "brightness" and shutil.which("brightnessctl"):
                pct = max(15, min(100, int(val)))
                subprocess.run(["brightnessctl", "set", f"{pct}%"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
                self._send_json(200, {"ok": True})
                return
            self._send_json(200, {"ok": False, "skipped": True})
            return

        if self.path == "/api/fs/write":
            parent_dir = str(data.get("dir", get_home_dir()))
            filename = os.path.basename(str(data.get("name", "")).strip())
            content = str(data.get("content", ""))
            if not filename or filename in (".", "..") or not is_within_home(parent_dir) or not os.path.isdir(parent_dir):
                self._send_json(400, {"ok": False, "error": "Destination invalide"})
                return
            target_file = os.path.join(os.path.realpath(parent_dir), filename)
            if not is_within_home(target_file):
                self._send_json(403, {"ok": False, "error": "Accès refusé hors $HOME"})
                return
            with open(target_file, "w", encoding="utf-8") as f:
                f.write(content)
            self._send_json(200, {"ok": True, "path": target_file})
            return

        if self.path == "/api/exec":
            cmd_line = str(data.get("command", "")).strip()
            cwd = str(data.get("cwd", get_home_dir()))
            if not is_within_home(cwd) or not os.path.isdir(cwd):
                cwd = get_home_dir()
            if not cmd_line:
                self._send_json(400, {"ok": False, "error": "Commande vide"})
                return
            try:
                proc = subprocess.run(
                    ["/bin/bash", "-lc", cmd_line],
                    cwd=os.path.realpath(cwd),
                    stdout=subprocess.PIPE,
                    stderr=subprocess.PIPE,
                    text=True,
                    timeout=10,
                )
                self._send_json(200, {
                    "ok": True,
                    "stdout": proc.stdout[:16384],
                    "stderr": proc.stderr[:8192],
                    "exitCode": proc.returncode,
                    "cwd": os.path.realpath(cwd),
                })
            except subprocess.TimeoutExpired:
                self._send_json(200, {"ok": False, "stdout": "", "stderr": "Timeout (10s dépassé)", "exitCode": 124, "cwd": cwd})
            return

        self._send_json(404, {"error": "Not found"})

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

cat > "$TARGET_ROOT/usr/local/bin/aetheros-win32-launch.sh" << 'EOFWIN32'
#!/bin/sh
set -u

export WINEPREFIX="${WINEPREFIX:-$HOME/.aetheros-wine}"
export WINEARCH=win64
export WINEFSYNC=1
export WINEESYNC=1
export STAGING_SHARED_MEMORY=1
export DXVK_STATE_CACHE=1
export DXVK_LOG_LEVEL=none
export WINEDEBUG="${WINEDEBUG:--all,err+module,err+loaddll}"

LOG_DIR="$HOME/.local/state"
LOG_FILE="$LOG_DIR/aetheros-wine.log"
mkdir -p "$LOG_DIR"
if [ -f "$LOG_FILE" ] && [ "$(wc -c < "$LOG_FILE" 2>/dev/null || echo 0)" -gt 2097152 ]; then
  mv -f "$LOG_FILE" "${LOG_FILE}.1" 2>/dev/null || true
fi

notify_error() {
  MSG="$1"
  if command -v kdialog >/dev/null 2>&1; then
    kdialog --title "AetherOS Win32 Runtime" --error "$MSG\n\nJournal : $LOG_FILE" >/dev/null 2>&1 || true
  elif command -v notify-send >/dev/null 2>&1; then
    notify-send -u critical "AetherOS Win32 Runtime" "$MSG (log: $LOG_FILE)" >/dev/null 2>&1 || true
  fi
}

if ! command -v wine >/dev/null 2>&1; then
  notify_error "Le moteur Wine n'est pas installé sur ce système."
  exit 127
fi

init_prefix() {
  mkdir -p "$WINEPREFIX"
  if [ ! -f "$WINEPREFIX/.aetheros-base-ok" ]; then
    echo "[$(date -Iseconds)] Initialisation du préfixe Win64 : $WINEPREFIX" >> "$LOG_FILE"
    WINEDLLOVERRIDES="mscoree,mshtml=d;winemenubuilder.exe=d" wineboot --init >> "$LOG_FILE" 2>&1 || true
    command -v wineserver >/dev/null 2>&1 && wineserver -w >> "$LOG_FILE" 2>&1 || true
    wine reg add 'HKCU\Software\Wine' /v Version /t REG_SZ /d win10 /f >> "$LOG_FILE" 2>&1 || true
    wine reg add 'HKCU\Control Panel\Desktop' /v FontSmoothing /t REG_SZ /d 2 /f >> "$LOG_FILE" 2>&1 || true
    wine reg add 'HKCU\Control Panel\Desktop' /v FontSmoothingType /t REG_DWORD /d 2 /f >> "$LOG_FILE" 2>&1 || true
    if command -v setup_dxvk >/dev/null 2>&1; then
      setup_dxvk install >> "$LOG_FILE" 2>&1 || true
    elif [ -x /usr/share/dxvk/setup_dxvk.sh ]; then
      /usr/share/dxvk/setup_dxvk.sh install >> "$LOG_FILE" 2>&1 || true
    fi
    touch "$WINEPREFIX/.aetheros-base-ok"
  fi
}

setup_runtimes() {
  echo ">>> Préparation du préfixe Win32 AetherOS ($WINEPREFIX)..."
  init_prefix
  if command -v winetricks >/dev/null 2>&1; then
    echo ">>> Installation silencieuse des bibliothèques Windows (vcrun2022, corefonts, dxvk)..."
    WINEDLLOVERRIDES="winemenubuilder.exe=d" winetricks -q vcrun2022 corefonts dxvk >> "$LOG_FILE" 2>&1 || \
      WINEDLLOVERRIDES="winemenubuilder.exe=d" winetricks -q vcrun2019 corefonts >> "$LOG_FILE" 2>&1 || true
  fi
  date -Iseconds > "$WINEPREFIX/.aetheros-ready"
  echo "✅ Environnement Windows (.exe / .msi / DirectX) prêt dans $WINEPREFIX"
}

case "${1:-}" in
  --init-only)
    init_prefix
    exit 0
    ;;
  --setup|--repair)
    setup_runtimes
    exit 0
    ;;
  --reset)
    echo ">>> Réinitialisation propre du préfixe Win32 (sauvegarde conservée)..."
    command -v wineserver >/dev/null 2>&1 && wineserver -k >> "$LOG_FILE" 2>&1 || true
    if [ -d "$WINEPREFIX" ]; then
      mv "$WINEPREFIX" "${WINEPREFIX}.bak.$(date +%s)" 2>/dev/null || rm -rf "$WINEPREFIX"
    fi
    setup_runtimes
    exit 0
    ;;
  --winecfg)
    init_prefix
    exec winecfg
    ;;
  --taskmgr)
    init_prefix
    exec wine taskmgr
    ;;
  --kill)
    command -v wineserver >/dev/null 2>&1 && exec wineserver -k
    exit 0
    ;;
  "")
    echo "Usage: $0 <fichier.exe|fichier.msi|fichier.bat> | --init-only | --setup | --reset | --winecfg | --kill" >&2
    exit 2
    ;;
esac

TARGET_INPUT="$1"
shift
if [ ! -f "$TARGET_INPUT" ]; then
  notify_error "Fichier Windows introuvable : $TARGET_INPUT"
  exit 1
fi

TARGET_ABS="$(realpath "$TARGET_INPUT")"
TARGET_DIR="$(dirname "$TARGET_ABS")"
EXT="$(printf '%s' "${TARGET_ABS##*.}" | tr '[:upper:]' '[:lower:]')"

init_prefix
cd "$TARGET_DIR" || exit 1

export WINEDLLOVERRIDES="${WINEDLLOVERRIDES:-winemenubuilder.exe=d}"
echo "[$(date -Iseconds)] Lancement Win32 ($EXT): $TARGET_ABS" >> "$LOG_FILE"

RC=0
case "$EXT" in
  msi)
    WIN_PATH="$(winepath -w "$TARGET_ABS" 2>/dev/null || printf '%s' "$TARGET_ABS")"
    wine msiexec /i "$WIN_PATH" "$@" >> "$LOG_FILE" 2>&1 || RC=$?
    ;;
  bat|cmd)
    WIN_PATH="$(winepath -w "$TARGET_ABS" 2>/dev/null || printf '%s' "$TARGET_ABS")"
    wine cmd /c "$WIN_PATH" "$@" >> "$LOG_FILE" 2>&1 || RC=$?
    ;;
  reg)
    WIN_PATH="$(winepath -w "$TARGET_ABS" 2>/dev/null || printf '%s' "$TARGET_ABS")"
    wine regedit "$WIN_PATH" >> "$LOG_FILE" 2>&1 || RC=$?
    ;;
  *)
    wine start /unix /wait "$TARGET_ABS" "$@" >> "$LOG_FILE" 2>&1 || RC=$?
    ;;
esac

if [ "$RC" -ne 0 ] && [ "$RC" -ne 1602 ]; then
  notify_error "L'application Windows '$(basename "$TARGET_ABS")' s'est terminée avec le code $RC.\nEssayez 'Installer Runtimes (vcrun2022/DXVK)' dans l'Exécuteur Win32."
fi
exit "$RC"
EOFWIN32
chmod +x "$TARGET_ROOT/usr/local/bin/aetheros-win32-launch.sh"

cat > "$TARGET_ROOT/usr/local/bin/aetheros-autostart.sh" << 'EOFSTART'
#!/bin/sh
if ! pgrep -f "aetheros-desktop-server.py" >/dev/null 2>&1; then
  nohup python3 /usr/local/bin/aetheros-desktop-server.py >/dev/null 2>&1 &
fi
command -v ollama >/dev/null 2>&1 && (pgrep -x ollama >/dev/null 2>&1 || OLLAMA_ORIGINS="http://127.0.0.1:3411" nohup ollama serve >/dev/null 2>&1 &)
plasma-apply-lookandfeel -a org.aetheros.cyberglass.desktop 2>/dev/null || lookandfeeltool -a org.aetheros.cyberglass.desktop 2>/dev/null || plasma-apply-lookandfeel -a org.kde.breezedark.desktop 2>/dev/null || true
plasma-apply-colorscheme AetherOSCyberGlass 2>/dev/null || true
plasma-apply-wallpaperimage /usr/share/wallpapers/aetheros.svg 2>/dev/null || true
xdg-mime default aetheros-win32-runner.desktop application/x-ms-dos-executable application/x-msi application/x-msdownload application/vnd.microsoft.portable-executable application/x-bat 2>/dev/null || true
[ ! -f "$HOME/.aetheros-wine/.aetheros-base-ok" ] && nohup /usr/local/bin/aetheros-win32-launch.sh --init-only >/dev/null 2>&1 &
sleep 2
pgrep -f "aetheros-open" >/dev/null 2>&1 || nohup /usr/local/bin/aetheros-open.sh "http://127.0.0.1:3411/index.html" >/dev/null 2>&1 &
EOFSTART

cat > "$TARGET_ROOT/usr/local/bin/aetheros-session.sh" << 'EOFSESS'
#!/bin/sh
export XDG_CURRENT_DESKTOP=KDE
export QT_QPA_PLATFORMTHEME=kde
(sleep 2; /usr/local/bin/aetheros-autostart.sh) >/dev/null 2>&1 &
if command -v startplasma-wayland >/dev/null 2>&1; then
  exec /usr/bin/startplasma-wayland
fi
exec /usr/bin/startplasma-x11
EOFSESS

cat > "$TARGET_ROOT/usr/local/bin/aetheros-install-lyra-ai.sh" << 'EOFLYRA'
#!/bin/sh
set -e
if ! command -v ollama >/dev/null 2>&1; then
  echo ">>> Installation d'Ollama pour Lyra IA Locale..."
  curl -fsSL https://ollama.com/install.sh | sh
fi
mkdir -p /etc/systemd/system/ollama.service.d
printf '[Service]\nEnvironment="OLLAMA_ORIGINS=http://127.0.0.1:3411"\n' > /etc/systemd/system/ollama.service.d/aetheros-cors.conf
systemctl daemon-reload 2>/dev/null || true
systemctl enable --now ollama 2>/dev/null || (OLLAMA_ORIGINS="http://127.0.0.1:3411" nohup ollama serve >/dev/null 2>&1 &)
sleep 2
ollama pull llama3.2
echo "✅ Lyra IA Locale (Ollama + llama3.2) prête !"
EOFLYRA

cat > "$TARGET_ROOT/usr/local/bin/aetheros-autoupdate.sh" << 'EOFUPD'
#!/bin/sh
command -v nobara-sync >/dev/null 2>&1 && nobara-sync cli >/var/log/aetheros-update.log 2>&1 || dnf5 upgrade -y --security >/var/log/aetheros-update.log 2>&1 || true
command -v freshclam >/dev/null 2>&1 && freshclam >/dev/null 2>&1 || true
command -v ollama >/dev/null 2>&1 && ollama pull llama3.2 >/dev/null 2>&1 || true
EOFUPD
chmod +x "$TARGET_ROOT/usr/local/bin/aetheros-"*.sh

# Dedicated AetherOS Sessions (Wayland & X11) + SDDM default
cat > "$TARGET_ROOT/usr/share/wayland-sessions/aetheros.desktop" << 'EOFWLS'
[Desktop Entry]
Name=AetherOS 24.11 (CD-Tech Wayland)
Comment=OS Hybride Linux & Windows (.exe) · Lyra IA
Exec=/usr/local/bin/aetheros-session.sh
TryExec=/usr/local/bin/aetheros-session.sh
Type=Application
DesktopNames=KDE
EOFWLS

cat > "$TARGET_ROOT/usr/share/xsessions/aetheros.desktop" << 'EOFXLS'
[Desktop Entry]
Name=AetherOS 24.11 (CD-Tech X11)
Comment=OS Hybride Linux & Windows (.exe) · Lyra IA
Exec=/usr/local/bin/aetheros-session.sh
TryExec=/usr/local/bin/aetheros-session.sh
Type=XSession
DesktopNames=KDE
EOFXLS

cat > "$TARGET_ROOT/etc/sddm.conf.d/aetheros.conf" << 'EOFSDDM'
[General]
DefaultSession=aetheros.desktop

[Theme]
Current=breeze
EOFSDDM

printf '[Service]\nEnvironment="OLLAMA_ORIGINS=http://127.0.0.1:3411"\n' > "$TARGET_ROOT/etc/systemd/system/ollama.service.d/aetheros-cors.conf"
printf '[Unit]\nDescription=AetherOS Auto-Security\nAfter=network-online.target\n[Service]\nType=oneshot\nExecStart=/usr/local/bin/aetheros-autoupdate.sh\n' > "$TARGET_ROOT/etc/systemd/system/aetheros-autoupdate.service"
printf '[Unit]\nDescription=Daily AetherOS Security & Lyra AI Update\n[Timer]\nOnCalendar=daily\nPersistent=true\n[Install]\nWantedBy=timers.target\n' > "$TARGET_ROOT/etc/systemd/system/aetheros-autoupdate.timer"
ln -sf /etc/systemd/system/aetheros-autoupdate.timer "$TARGET_ROOT/etc/systemd/system/timers.target.wants/aetheros-autoupdate.timer"

printf '[Desktop Entry]\nType=Application\nName=AetherOS Win32 (.exe / .msi)\nExec=/usr/local/bin/aetheros-win32-launch.sh %%f\nIcon=application-x-ms-dos-executable\nTerminal=false\nMimeType=application/x-ms-dos-executable;application/x-msdownload;application/vnd.microsoft.portable-executable;application/x-msi;application/x-ms-ne-executable;application/x-bat;\n' > "$TARGET_ROOT/usr/share/applications/aetheros-win32-runner.desktop"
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
  cp "$TARGET_ROOT/etc/skel/.config/kdeglobals" "$TARGET_ROOT/home/liveuser/.config/kdeglobals"
  cp "$TARGET_ROOT/etc/skel/.config/plasmarc" "$TARGET_ROOT/home/liveuser/.config/plasmarc"
  cp "$TARGET_ROOT/etc/skel/.config/kwinrc" "$TARGET_ROOT/home/liveuser/.config/kwinrc"
  chmod +x "$TARGET_ROOT/home/liveuser/Desktop/AetherOS.desktop"
  chown -R --reference="$TARGET_ROOT/home/liveuser" "$TARGET_ROOT/home/liveuser/.config" "$TARGET_ROOT/home/liveuser/Desktop" || true
fi

for CD in "$TARGET_ROOT/etc/calamares" "$TARGET_ROOT/usr/share/calamares"; do
  for BD in "$CD"/branding/nobara*/branding.desc; do
    if [ -f "$BD" ]; then
      cp "$TARGET_ROOT/usr/share/aetheros/aetheros-logo.png" "$(dirname "$BD")/aetheros-logo.png" 2>/dev/null || true
      sed -i 's/Nobara Linux/AetherOS 24.11/g; s/Nobara/AetherOS/g; s/#292F34/#040710/g; s/#760da6/#00f0ff/g; s|/usr/share/calamares/branding/nobara_branding/nobara-logo.png|/usr/share/aetheros/aetheros-logo.png|g' "$BD" || true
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

echo ">>> Vérification & installation des moteurs système (Wine Win32/64, DXVK, Winetricks, ClamAV)..."
has_chroot_cmd() {
  chroot "$TARGET_ROOT" /bin/sh -c "command -v \"$1\" >/dev/null 2>&1"
}

if ! has_chroot_cmd wine || ! has_chroot_cmd winetricks || ! has_chroot_cmd cabextract || ! has_chroot_cmd clamscan; then
  mount --bind /dev "$TARGET_ROOT/dev"; mount --make-private "$TARGET_ROOT/dev"
  mount --bind /dev/pts "$TARGET_ROOT/dev/pts"
  mount -t proc proc "$TARGET_ROOT/proc"
  mount -t sysfs sys "$TARGET_ROOT/sys"
  mount -t tmpfs tmpfs "$TARGET_ROOT/run"
  mv "$TARGET_ROOT/etc/resolv.conf" "$WORK_DIR/resolv.orig" 2>/dev/null || true
  cp -L /etc/resolv.conf "$TARGET_ROOT/etc/resolv.conf"
  if ! has_chroot_cmd wine; then
    chroot "$TARGET_ROOT" dnf install -y wine
  fi
  chroot "$TARGET_ROOT" dnf install -y --skip-unavailable winetricks cabextract p7zip p7zip-plugins wine-mono wine-dxvk vkd3d vulkan-loader kdialog clamav brightnessctl vulkan-tools || true
  chroot "$TARGET_ROOT" dnf install -y --skip-unavailable mesa-vulkan-drivers.i686 vulkan-loader.i686 wine-core.i686 || true
  chroot "$TARGET_ROOT" dnf clean all
  rm -f "$TARGET_ROOT/etc/resolv.conf"
  mv "$WORK_DIR/resolv.orig" "$TARGET_ROOT/etc/resolv.conf" 2>/dev/null || true
  for m in dev/pts dev proc sys run; do umount -lf "$TARGET_ROOT/$m"; done
fi
if ! has_chroot_cmd wine && ! has_chroot_cmd wine64; then
  echo "Erreur : Wine absent de l'image." >&2
  exit 1
fi

MIMEAPPS="$TARGET_ROOT/etc/xdg/mimeapps.list"
grep -qs '^\[Default Applications\]' "$MIMEAPPS" 2>/dev/null || printf '[Default Applications]\n' >> "$MIMEAPPS"
for type in application/x-ms-dos-executable application/x-msdownload application/vnd.microsoft.portable-executable application/x-msi application/x-ms-ne-executable application/x-bat; do
  sed -i "\|^$type=|d" "$MIMEAPPS"
  sed -i "/^\[Default Applications\]/a $type=aetheros-win32-runner.desktop" "$MIMEAPPS"
done
cp "$MIMEAPPS" "$TARGET_ROOT/etc/skel/.config/mimeapps.list" 2>/dev/null || true
if [ -d "$TARGET_ROOT/home/liveuser" ]; then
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
echo "✅ ISO AetherOS 24.11 autonome compilée et prête pour Ventoy/Rufus : $OUTPUT_ISO"
