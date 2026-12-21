/**
 * Builds the 100% offline + online AetherOS Casper Preseed & Nobara 44 Multi-Initrd
 * CPIO overlay payloads stored in Sectors 20..31 (byte offset 40,960, max 24,576 bytes).
 *
 * All branding dynamically uses the user's custom OS name (`distroName`).
 * Keeps technical compatibility intact (e.g. Nobara `VERSION_ID="44"` & `CDLABEL`,
 * Calamares `componentName`) so Ventoy/Rufus live boot & permanent SSD install work natively.
 */

function sanitizeOsLabel(raw?: string): string {
  const clean = (raw || 'AetherOS 24.11')
    .replace(/["'`$\\<>;&|/\r\n]/g, '')
    .trim()
    .slice(0, 42);
  return clean || 'AetherOS 24.11';
}

function sanitizeOriginUrl(rawUrl?: string): string {
  const fallback = 'https://aetheros.local';
  if (!rawUrl) return fallback;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return fallback;
    }
    const cleanOrigin = parsed.origin.replace(/["'`$\\<>;&|\r\n\s]/g, '');
    return cleanOrigin || fallback;
  } catch {
    return fallback;
  }
}

export function buildStandaloneOfflineAetherHtml(
  originUrl: string,
  distroName = 'AetherOS 24.11'
): string {
  const safeOrigin = sanitizeOriginUrl(originUrl);
  const fullName = sanitizeOsLabel(distroName);
  const shortName = fullName.split(' ')[0] || 'AetherOS';
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${fullName}</title><style>
*{box-sizing:border-box;margin:0;padding:0;user-select:none;font:12px system-ui,sans-serif}
:root{--g:linear-gradient(135deg,#042138a8,#140a32a3,#35072ba8);--b:1px solid #00f0ff66}
body{width:100vw;height:100vh;overflow:hidden;background:radial-gradient(circle at 20% 20%,#08253a,#0a0c24 52%,#1c061f);color:#f8fafc}
#uefi{position:fixed;inset:0;z-index:99;background:#040710;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:32px 20px}
.sp{width:28px;height:28px;border-radius:50%;border:3px solid #102033;border-top-color:#00f0ff;border-right-color:#d946ef;animation:s .9s linear infinite}@keyframes s{to{transform:rotate(360deg)}}
#bf{position:fixed;inset:0;z-index:90;pointer-events:none}
header{height:38px;background:#060913d0;border-bottom:var(--b);display:flex;align-items:center;justify-content:space-between;padding:0 14px}
nav{display:flex;gap:12px;color:#cbd5e1}nav a{cursor:pointer}nav a:hover{color:#00f0ff}
.bs{background:linear-gradient(135deg,#22d3ee,#4f46e5,#c026d3);color:#fff;border:0;padding:5px 11px;border-radius:6px;font-weight:700;cursor:pointer}
.st{width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,#22d3ee,#4f46e5,#c026d3);border:0;display:flex;align-items:center;justify-content:center;cursor:pointer}
main{height:calc(100vh - 38px);padding:12px;display:flex;position:relative}
#scs{display:flex;flex-direction:column;flex-wrap:wrap;gap:6px;height:calc(100% - 54px)}
.sc{width:74px;background:0;border:1px solid transparent;color:#fff;display:flex;flex-direction:column;align-items:center;padding:4px;border-radius:6px;cursor:pointer}.sc:hover{background:#00f0ff24;border:var(--b)}
.sc i{width:30px;height:30px;border-radius:7px;display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:800}
.sc span{font-size:10px;font-weight:600;margin-top:3px;text-shadow:0 1px 3px #000}
.gl{background:var(--g);backdrop-filter:blur(20px);border:var(--b);border-radius:8px}
.win{position:absolute;top:24px;left:180px;width:680px;height:415px;box-shadow:0 20px 55px #000a;display:flex;flex-direction:column;overflow:hidden}
.wb{height:34px;background:var(--g);border-bottom:var(--b);display:flex;align-items:center;justify-content:space-between;padding:0 12px;font-weight:700}
.wc{flex:1;padding:14px;overflow-y:auto;font-size:13px;line-height:1.45}
.cds{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}
.cd{background:#070f228c;border:var(--b);border-radius:6px;padding:8px;font-size:11px;color:#cbd5e1}
footer{position:fixed;bottom:10px;left:50%;transform:translateX(-50%);padding:5px 12px;display:flex;align-items:center;gap:7px;z-index:10}
.di{width:30px;height:30px;border:0;border-radius:6px;color:#fff;font-weight:800;font-size:11px;cursor:pointer}
.db{background:0;border:0;color:#34d399;padding:5px 7px;cursor:pointer;font-size:11px;font-weight:600}
.dt{width:6px;height:6px;border-radius:2px;background:#64748b;border:0;cursor:pointer}.dt.on{width:13px;background:#00f0ff}
#qp{position:fixed;bottom:56px;right:16px;width:255px;background:#081228e0;border:var(--b);border-radius:8px;padding:10px;z-index:20;display:none}
.qg{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:7px 0}
.qt{padding:6px;border-radius:6px;border:var(--b);background:#070f2299;color:#fff;cursor:pointer;text-align:left;font-size:11px}.qt.on{background:#00f0ff;color:#040710}
#cx{position:fixed;width:180px;background:#081228e6;border:var(--b);border-radius:8px;padding:4px 0;z-index:30;display:none}
.ci{padding:6px 11px;cursor:pointer;display:flex;justify-content:space-between}.ci:hover{background:#00f0ff2e;color:#00f0ff}
</style></head><body oncontextmenu="scx(event)" onclick="hp()">
<div id="bf"></div><div id="uefi"><div style="font:11px monospace;color:#00f0ff;letter-spacing:2px">UEFI BGRT · ${fullName.toUpperCase()}</div><div style="text-align:center"><svg id="lg" width="80" height="80" viewBox="0 0 120 120"><polygon points="22,14 56,14 56,56 14,56 14,22" fill="#00f0ff"/><polygon points="64,14 98,14 106,22 106,56 64,56" fill="#6366f1"/><polygon points="14,64 56,64 56,106 22,106 14,98" fill="#06b6d4"/><polygon points="64,64 106,64 106,98 98,106 64,106" fill="#d946ef"/><circle cx="60" cy="60" r="14" fill="#040710"/><path d="M60 50L68 60L60 70L52 60Z" fill="#00f0ff"/></svg><div style="margin-top:8px;font-size:19px;font-weight:800">${shortName} <span style="font-size:13px;color:#94a3b8">propulsé par</span> <span style="color:#00f0ff">CD-Tech</span></div><div style="font-size:11px;color:#38bdf8;margin-top:4px">${fullName} · Sécurité Auto · Lyra IA</div><div class="sp" style="margin:12px auto 0"></div></div><button onclick="uefi.style.display='none'" class="bs">Entrer →</button></div>
<header><b style="color:#00f0ff">${fullName}</b><nav><a onclick="oa('lyra')">Lyra IA</a><a onclick="oa('exe')">.exe</a><a onclick="oa('files')">Fichiers</a><a onclick="oa('term')">Terminal</a><a onclick="sc()">Studio</a></nav><button class="bs" onclick="oa('inst')">Installer SSD</button></header>
<main><div id="scs"></div><div class="win gl"><div class="wb"><span id="wt">${fullName} — CD-Tech</span><span style="font:11px monospace;color:#34d399" id="wb">Bureau 1/3</span></div><div class="wc" id="wc"><h2 style="font-size:17px;color:#38bdf8;margin-bottom:6px">Bienvenue sur ${fullName}</h2><p style="color:#cbd5e1">Noyau Linux Hybride + Proton-GE/DX12 + sécurité auto <b>Nobara</b> + IA locale <b>Lyra</b>.</p><div class="cds"><div class="cd"><b style="color:#34d399">Sécurité Auto</b><br>nobara-sync + dnf5.</div><div class="cd"><b style="color:#38bdf8">Lyra IA Locale</b><br>Ollama + CD-Tech.</div><div class="cd"><b style="color:#f472b6">.exe & SSD</b><br>Proton-GE & Calamares.</div></div><div style="margin-top:10px;padding:9px;border-radius:8px;background:#0284c72e;border:var(--b);display:flex;align-items:center;justify-content:space-between"><div><b>Bureau Complet ${shortName}</b><div style="font-size:11px;color:#cbd5e1">Connectez Internet pour ouvrir l'interface complète.</div></div><button class="bs" onclick="sc()">Ouvrir →</button></div></div></div></main>
<div id="cx"><div class="ci" onclick="oa('lyra')"><span>Lyra IA</span><span>IA</span></div><div class="ci" onclick="oa('files')"><span>Fichiers</span><span>C:\\</span></div><div class="ci" onclick="oa('term')"><span>Terminal</span><span>&gt;_</span></div><div class="ci" onclick="rb()"><span>Boot UEFI</span><span>BGRT</span></div><div class="ci" onclick="sc()"><span>Bureau Web</span><span>Cloud</span></div></div>
<div id="qp" onclick="event.stopPropagation()"><div style="display:flex;justify-content:space-between;font-weight:700"><span>Matériel</span><button onclick="rb()" class="bs" style="padding:2px 7px;font-size:10px">UEFI</button></div><div class="qg"><button class="qt on" onclick="this.classList.toggle('on')"><b>Wi-Fi 6E</b><div>WPA3</div></button><button class="qt on" onclick="this.classList.toggle('on')"><b>Bluetooth</b><div>LDAC</div></button><button class="qt on" onclick="this.classList.toggle('on')"><b>MàJ Auto</b><div>Nobara</div></button><button class="qt" onclick="ng=!ng;this.classList.toggle('on');uf()"><b>Nocturne</b><div>3800K</div></button></div><div style="font-size:11px;margin-top:4px">Son: <span id="vl">78%</span><input type="range" min="0" max="100" value="78" style="width:100%" oninput="vl.innerText=tv.innerText=this.value+'%'"></div><div style="font-size:11px;margin-top:4px">Luminosité: <span id="bl">100%</span><input type="range" min="35" max="100" value="100" style="width:100%" oninput="br=+this.value;bl.innerText=this.value+'%';uf()"></div></div>
<footer class="gl" onclick="event.stopPropagation()"><button class="st" id="stb" onclick="oa('lyra')"></button><div style="display:flex;gap:4px"><button class="dt on" id="d1" onclick="sw(1)"></button><button class="dt" id="d2" onclick="sw(2)"></button><button class="dt" id="d3" onclick="sw(3)"></button></div><div id="dk" style="display:flex;gap:5px"></div><button class="db" onclick="qp.style.display=qp.style.display==='block'?'none':'block'">Wi-Fi · <span id="tv">78%</span></button></footer>
<script>
const U="${safeOrigin}",A=[['lyra','Lyra IA','#a855f7','LY','Lyra IA Locale (Ollama + CD-Tech) à MàJ auto.'],['brave','Brave','#f97316','B','Navigateur Brave.'],['outlook','Outlook','#0284c7','O','Messagerie.'],['files','Fichiers','#f59e0b','F','Explorateur C:\\\\ & /home.'],['vscode','VS Code','#0ea5e9','<>','IDE Linux & Win32.'],['def','Sécurité','#059669','SH','MàJ sécurité auto Nobara.'],['term','Terminal','#0f172a','>_','<pre style="background:#020617;padding:8px;border-radius:6px;color:#34d399">nobara-sync: ON\\nLyra Ollama: READY</pre>'],['exe','Apps .exe','#0284c7','W','Proton-GE .exe/.msi.'],['xbox','Game Pass','#107c10','XB','Xbox Cloud.<div style="margin-top:8px"><button class="bs" style="background:#107c10" onclick="location.href=\\'https://www.xbox.com/fr-FR/play\\'">Xbox →</button></div>'],['inst','Installer','#d946ef','SSD','Calamares installe ${fullName} sur SSD.']];
stb.innerHTML=lg.outerHTML.replace(/80/g,'17');
scs.innerHTML=A.map(a=>'<button class="sc" onclick="oa(\\''+a[0]+'\\')"><i style="background:'+a[2]+'">'+a[3]+'</i><span>'+a[1]+'</span></button>').join('');
dk.innerHTML=A.slice(0,9).map(a=>'<button class="di" style="background:'+a[2]+'" onclick="oa(\\''+a[0]+'\\')">'+a[3]+'</button>').join('');
setTimeout(()=>{uefi.style.display='none'},1400);
function rb(){uefi.style.display='flex';setTimeout(()=>{uefi.style.display='none'},1500);}
function sc(){location.href=U;}
function hp(){qp.style.display='none';cx.style.display='none';}
function scx(e){e.preventDefault();cx.style.left=Math.min(e.clientX,innerWidth-190)+'px';cx.style.top=Math.min(e.clientY,innerHeight-170)+'px';cx.style.display='block';}
function sw(n){[1,2,3].forEach(i=>document.getElementById('d'+i).className='dt'+(i===n?' on':''));wb.innerText='Bureau '+n+'/3';}
let ng=0,br=100;
function uf(){bf.style.backgroundColor=ng?'rgba(255,140,40,.16)':'transparent';bf.style.boxShadow=br<100?'inset 0 0 0 9999px rgba(0,0,0,'+((100-br)/100*.68)+')':'none';}
function oa(id){const a=A.find(x=>x[0]===id);if(a){wt.innerText=a[1]+' — ${fullName}';wc.innerHTML='<h3 style="color:#38bdf8;margin-bottom:6px">'+a[1]+'</h3><p>'+a[4]+'</p><div style="margin-top:10px"><button class="bs" onclick="sc()">Bureau →</button></div>';}}
</script></body></html>`;
}

export function buildCasperPreseedPayloadSectors20To31(
  originUrl: string,
  distroName = 'AetherOS 24.11'
): Uint8Array {
  const maxBytes = 12 * 2048; // 24,576 bytes (Sectors 20..31)
  const encoder = new TextEncoder();
  const safeOrigin = sanitizeOriginUrl(originUrl);
  const fullName = sanitizeOsLabel(distroName);
  const shortName = fullName.split(' ')[0] || 'AetherOS';
  const hostSlug = shortName.toLowerCase().replace(/[^a-z0-9-]/g, '') || 'aetheros';

  const compactHtml = buildStandaloneOfflineAetherHtml(safeOrigin, fullName)
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .join('\n');

  const pyqtSplashPy = [
    'import os, sys, subprocess',
    'from PyQt5.QtWidgets import QApplication, QWidget, QVBoxLayout, QHBoxLayout, QLabel, QPushButton',
    'from PyQt5.QtCore import Qt',
    'app = QApplication(sys.argv)',
    'w = QWidget()',
    `w.setWindowTitle("${fullName}")`,
    'w.setStyleSheet("background-color:#040710;color:#f8fafc;font-family:sans-serif;")',
    'lay = QVBoxLayout(w)',
    'lay.setAlignment(Qt.AlignCenter)',
    'lay.setSpacing(14)',
    'logo = QLabel("<div style=\'text-align:center;\'><span style=\'font-size:48px;color:#00f0ff;\'>&#9632;</span> <span style=\'font-size:48px;color:#6366f1;\'>&#9632;</span><br><span style=\'font-size:48px;color:#06b6d4;\'>&#9632;</span> <span style=\'font-size:48px;color:#d946ef;\'>&#9632;</span></div>")',
    'lay.addWidget(logo)',
    `t = QLabel("${shortName} propulse par CD-Tech")`,
    't.setAlignment(Qt.AlignCenter)',
    't.setStyleSheet("font-size:36px;font-weight:bold;color:#f8fafc;")',
    'lay.addWidget(t)',
    's = QLabel("UEFI SecureBoot · Noyau Linux Hybride + Couche Windows Win32 & DirectX 12")',
    's.setAlignment(Qt.AlignCenter)',
    's.setStyleSheet("font-size:15px;color:#00f0ff;")',
    'lay.addWidget(s)',
    'row = QHBoxLayout()',
    `b1 = QPushButton("Bureau ${shortName}")`,
    'b1.setStyleSheet("background:#0284c7;color:white;padding:12px 18px;border-radius:10px;font-weight:bold;font-size:14px;")',
    'b1.clicked.connect(lambda: subprocess.Popen(["/usr/local/bin/aetheros-open.sh", "http://127.0.0.1:3411/index.html"]))',
    'row.addWidget(b1)',
    'b2 = QPushButton("Studio Cloud (Wi-Fi)")',
    'b2.setStyleSheet("background:#6366f1;color:white;padding:12px 16px;border-radius:10px;font-weight:bold;font-size:14px;")',
    `b2.clicked.connect(lambda: subprocess.Popen(["/usr/local/bin/aetheros-open.sh", "${safeOrigin}"]))`,
    'row.addWidget(b2)',
    'if os.path.exists("/usr/bin/calamares"):',
    `    b3 = QPushButton("Installer ${shortName} sur SSD")`,
    '    b3.setStyleSheet("background:#059669;color:white;padding:12px 18px;border-radius:10px;font-weight:bold;font-size:14px;")',
    '    b3.clicked.connect(lambda: subprocess.Popen(["sudo", "calamares"]))',
    '    row.addWidget(b3)',
    'b4 = QPushButton("Wi-Fi / Bureau")',
    'b4.setStyleSheet("background:#1e293b;color:#cbd5e1;padding:12px 16px;border-radius:10px;font-size:13px;")',
    'b4.clicked.connect(lambda: w.showMinimized())',
    'row.addWidget(b4)',
    'lay.addLayout(row)',
    'w.showFullScreen()',
    'sys.exit(app.exec_())',
  ].join('\n');

  const scriptText = [
    '#!/bin/sh',
    'export PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin',
    'mkdir -p /usr/share/aetheros /usr/share/wallpapers /usr/local/bin /etc/xdg/autostart /usr/share/xsessions',
    'cat > /etc/os-release << "EOF"',
    `PRETTY_NAME="${fullName} (Hybrid Linux + Win32/DX12)"`,
    `NAME="${shortName}"`,
    'VERSION_ID="24.11"',
    'VERSION="24.11 (Hybrid)"',
    'VERSION_CODENAME=noble',
    `ID=${hostSlug}`,
    'ID_LIKE="ubuntu debian"',
    `HOME_URL="${safeOrigin}"`,
    'EOF',
    'cp /etc/os-release /usr/lib/os-release 2>/dev/null || true',
    `echo "${hostSlug}" > /etc/hostname 2>/dev/null || true`,
    'cat > /usr/share/aetheros/index.html << "EOF_AETHER_HTML"',
    compactHtml,
    'EOF_AETHER_HTML',
    'cat > /usr/share/aetheros/splash.py << "EOF_AETHER_PY"',
    pyqtSplashPy,
    'EOF_AETHER_PY',
    'cat > /usr/share/wallpapers/aetheros.svg << "EOF"',
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#040710"/><stop offset="50%" stop-color="#0f172a"/><stop offset="100%" stop-color="#220726"/></linearGradient></defs><rect width="1920" height="1080" fill="url(#g)"/><rect x="896" y="420" width="56" height="56" rx="10" fill="#00f0ff"/><rect x="964" y="420" width="56" height="56" rx="10" fill="#6366f1"/><rect x="896" y="488" width="56" height="56" rx="10" fill="#06b6d4"/><rect x="964" y="488" width="56" height="56" rx="10" fill="#d946ef"/><text x="960" y="605" fill="#f8fafc" font-family="sans-serif" font-size="38" font-weight="bold" text-anchor="middle">${fullName}</text></svg>`,
    'EOF',
    'for wp in /usr/share/wallpapers/Next/contents/images/*; do cp /usr/share/wallpapers/aetheros.svg "$wp" 2>/dev/null || true; done',
    'cat > /usr/local/bin/aetheros-open.sh << "EOF"',
    '#!/bin/sh',
    'URL="${1:-http://127.0.0.1:3411/index.html}"',
    'for b in brave-browser brave /snap/bin/firefox firefox chromium chromium-browser google-chrome; do',
    '  if [ -x "$b" ] || command -v "$b" >/dev/null 2>&1; then',
    '    case "$b" in',
    '      *firefox*) exec "$b" --new-window "$URL" ;;',
    '      *) exec "$b" --new-window --no-first-run --disable-infobars --app="$URL" ;;',
    '    esac',
    '  fi',
    'done',
    'exec python3 /usr/share/aetheros/splash.py',
    'EOF',
    'chmod +x /usr/local/bin/aetheros-open.sh',
    'cat > /usr/local/bin/aetheros-autostart.sh << "EOF"',
    '#!/bin/bash',
    'if ! pgrep -f "http.server 3411" >/dev/null 2>&1; then',
    '  python3 -m http.server 3411 --bind 127.0.0.1 --directory /usr/share/aetheros >/dev/null 2>&1 &',
    'fi',
    'lookandfeeltool -a org.kde.breezedark.desktop 2>/dev/null || plasma-apply-lookandfeel -a org.kde.breezedark.desktop 2>/dev/null || true',
    'plasma-apply-wallpaperimage /usr/share/wallpapers/aetheros.svg 2>/dev/null || true',
    'sleep 1',
    'if ! pgrep -f "aetheros-open|splash.py" >/dev/null 2>&1; then',
    '  nohup /usr/local/bin/aetheros-open.sh "http://127.0.0.1:3411/index.html" >/dev/null 2>&1 &',
    'fi',
    'EOF',
    'chmod +x /usr/local/bin/aetheros-autostart.sh',
    'cat > /usr/local/bin/aetheros-session.sh << "EOF"',
    '#!/bin/bash',
    '(sleep 2; /usr/local/bin/aetheros-autostart.sh) >/dev/null 2>&1 &',
    'exec /usr/bin/startplasma-x11',
    'EOF',
    'chmod +x /usr/local/bin/aetheros-session.sh',
    'cat > /usr/share/xsessions/aetheros.desktop << "EOF"',
    '[Desktop Entry]',
    'Type=XSession',
    `Name=${fullName}`,
    'Exec=/usr/local/bin/aetheros-session.sh',
    'TryExec=/usr/local/bin/aetheros-session.sh',
    'EOF',
    'cat > /etc/xdg/autostart/aetheros.desktop << "EOF"',
    '[Desktop Entry]',
    'Type=Application',
    `Name=${fullName} Desktop`,
    'Exec=/usr/local/bin/aetheros-autostart.sh',
    'X-KDE-autostart-after=panel',
    'EOF',
    'cat > /usr/local/bin/aetheros-install-to-ssd.sh << "EOFSSD"',
    '#!/bin/sh',
    'R="$1"',
    '[ -d "$R/etc" ] || for c in /tmp/calamares-root-*; do [ -d "$c/etc" ] && R="$c" && break; done',
    '[ -n "$R" ] && [ -d "$R/etc" ] || exit 0',
    'mkdir -p "$R/usr/share/aetheros" "$R/usr/share/wallpapers" "$R/usr/local/bin" "$R/etc/xdg/autostart" "$R/etc/skel/.config/autostart" "$R/usr/share/xsessions" "$R/etc/sddm.conf.d"',
    'cp /etc/os-release "$R/etc/os-release" 2>/dev/null || true',
    'cp /etc/os-release "$R/usr/lib/os-release" 2>/dev/null || true',
    'cp -a /usr/share/aetheros/* "$R/usr/share/aetheros/" 2>/dev/null || true',
    'cp /usr/share/wallpapers/aetheros.svg "$R/usr/share/wallpapers/aetheros.svg" 2>/dev/null || true',
    'for wp in "$R"/usr/share/wallpapers/Next/contents/images/*; do cp /usr/share/wallpapers/aetheros.svg "$wp" 2>/dev/null || true; done',
    'cp /usr/local/bin/aetheros-autostart.sh /usr/local/bin/aetheros-session.sh /usr/local/bin/aetheros-open.sh "$R/usr/local/bin/" 2>/dev/null || true',
    'chmod +x "$R/usr/local/bin/aetheros-"*.sh 2>/dev/null || true',
    'cp /usr/share/xsessions/aetheros.desktop "$R/usr/share/xsessions/aetheros.desktop" 2>/dev/null || true',
    'cp /etc/xdg/autostart/aetheros.desktop "$R/etc/xdg/autostart/aetheros.desktop" 2>/dev/null || true',
    'cp /etc/xdg/autostart/aetheros.desktop "$R/etc/skel/.config/autostart/aetheros.desktop" 2>/dev/null || true',
    'rm -f "$R/usr/share/xsessions/kubuntu-live-environment.desktop" "$R/etc/xdg/autostart/org.kde.plasma-welcome.desktop" 2>/dev/null || true',
    'sed -i "s/^Session=.*/Session=aetheros.desktop/" "$R/etc/sddm.conf" "$R/etc/sddm.conf.d/"* 2>/dev/null || true',
    'for d in "$R"/home/*; do',
    '  if [ -d "$d" ]; then',
    '    mkdir -p "$d/.config/autostart" "$d/Desktop"',
    '    cp /etc/xdg/autostart/aetheros.desktop "$d/.config/autostart/aetheros.desktop" 2>/dev/null || true',
    `    cp /etc/xdg/autostart/aetheros.desktop "$d/Desktop/${shortName}.desktop" 2>/dev/null || true`,
    `    chmod +x "$d/Desktop/${shortName}.desktop" 2>/dev/null || true`,
    '    chroot "$R" chown -R 1000:1000 "/home/$(basename "$d")/.config" "/home/$(basename "$d")/Desktop" 2>/dev/null || true',
    '  fi',
    'done',
    'if [ -f "$R/etc/default/grub" ]; then',
    `  sed -i "s/^GRUB_DISTRIBUTOR=.*/GRUB_DISTRIBUTOR=\\"${fullName}\\"/" "$R/etc/default/grub" 2>/dev/null || true`,
    '  chroot "$R" update-grub >/dev/null 2>&1 || true',
    'fi',
    'exit 0',
    'EOFSSD',
    'chmod +x /usr/local/bin/aetheros-install-to-ssd.sh',
    'if [ -d /etc/calamares/branding/kubuntu ]; then',
    '  cp /usr/share/wallpapers/aetheros.svg /etc/calamares/branding/kubuntu/aetheros.svg 2>/dev/null || true',
    `  sed -i "s/Kubuntu/${shortName}/g; s/24\\.04 LTS/24.11 Hybrid/g; s/welcome\\.png/aetheros.svg/g; s/logo\\.png/aetheros.svg/g; s/#6C7B93/#040710/g; s/#0068C8/#00f0ff/g" /etc/calamares/branding/kubuntu/branding.desc 2>/dev/null || true`,
    '  cat > /etc/calamares/branding/kubuntu/show.qml << "EOFQML"',
    'import QtQuick 2.0;',
    'import calamares.slideshow 1.0;',
    'Presentation { Slide { Image { anchors.fill: parent; fillMode: Image.PreserveAspectFit; source: "aetheros.svg" } } }',
    'EOFQML',
    'fi',
    'if [ -d /etc/calamares/modules ]; then',
    '  sed -i "s/desktopFile: \\"plasma\\"/desktopFile: \\"aetheros\\"/" /etc/calamares/modules/displaymanager.conf 2>/dev/null || true',
    '  cat > /etc/calamares/modules/shellprocess_logs.conf << "EOFLOG"',
    '---',
    'dontChroot: true',
    'timeout: 120',
    'script:',
    '    - /usr/local/bin/aetheros-install-to-ssd.sh @@ROOT@@',
    '    - calamares-logs-helper @@ROOT@@ || true',
    'EOFLOG',
    'fi',
    'sed -i "s/^Session=.*/Session=aetheros.desktop/" /etc/sddm.conf 2>/dev/null || true',
    'rm -f /usr/share/xsessions/kubuntu-live-environment.desktop /etc/xdg/autostart/org.kde.plasma-welcome.desktop 2>/dev/null || true',
    'for d in /home/*; do',
    '  if [ -d "$d" ]; then',
    '    mkdir -p "$d/.config/autostart" "$d/Desktop"',
    '    cp /etc/xdg/autostart/aetheros.desktop "$d/.config/autostart/aetheros.desktop" 2>/dev/null || true',
    `    cp /etc/xdg/autostart/aetheros.desktop "$d/Desktop/${shortName}.desktop" 2>/dev/null || true`,
    `    chmod +x "$d/Desktop/${shortName}.desktop" 2>/dev/null || true`,
    '    chown -R 1000:1000 "$d/.config/autostart" "$d/Desktop" 2>/dev/null || true',
    '  fi',
    'done',
    'exec /sbin/init "$@"',
    '',
  ].join('\n');

  const encoded = encoder.encode(scriptText);
  if (encoded.length > maxBytes) {
    throw new Error(`Init payload (${encoded.length}B) exceeds 24,576B limit`);
  }
  return encoded;
}

/**
 * Fallback 2048-byte PID 1 init script placed at original Sector 774 (offset 1,585,152)
 * in case any mount reads Sector 774 instead of Sector 20.
 */
export function buildSector774FallbackScript(
  originUrl: string,
  distroName = 'AetherOS 24.11'
): Uint8Array {
  const encoder = new TextEncoder();
  const safeOrigin = sanitizeOriginUrl(originUrl);
  const fullName = sanitizeOsLabel(distroName);
  const script = [
    '#!/bin/sh',
    'export PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin',
    'mkdir -p /usr/local/bin /etc/xdg/autostart /usr/share/xsessions',
    'cat > /usr/local/bin/aetheros-autostart.sh << "EOF"',
    '#!/bin/bash',
    'lookandfeeltool -a org.kde.breezedark.desktop 2>/dev/null || true',
    `nohup firefox --kiosk "${safeOrigin}" >/dev/null 2>&1 &`,
    'EOF',
    'chmod +x /usr/local/bin/aetheros-autostart.sh',
    'cat > /usr/local/bin/aetheros-session.sh << "EOF"',
    '#!/bin/bash',
    '(sleep 2; /usr/local/bin/aetheros-autostart.sh) >/dev/null 2>&1 &',
    'exec /usr/bin/startplasma-x11',
    'EOF',
    'chmod +x /usr/local/bin/aetheros-session.sh',
    'cat > /usr/share/xsessions/aetheros.desktop << "EOF"',
    '[Desktop Entry]',
    'Type=XSession',
    `Name=${fullName}`,
    'Exec=/usr/local/bin/aetheros-session.sh',
    'EOF',
    'sed -i "s/^Session=.*/Session=aetheros.desktop/" /etc/sddm.conf 2>/dev/null || true',
    'rm -f /usr/share/xsessions/kubuntu-live-environment.desktop 2>/dev/null || true',
    'exec /sbin/init "$@"',
    '',
  ].join('\n');
  return encoder.encode(script).slice(0, 2048);
}

interface CpioEntry {
  name: string;
  mode: number;
  data: Uint8Array;
}

/**
 * Builds an uncompressed SVR4 "newc" (070701) CPIO archive in pure TypeScript.
 * Linux kernel unpack_to_rootfs() natively unpacks concatenated newc CPIO archives
 * passed via GRUB2 multi-initrd: `initrd /images/pxeboot/initrd.img /Fedora-Legal-README.txt`.
 */
export function buildNewcCpioArchive(entries: CpioEntry[]): Uint8Array {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  let totalLen = 0;

  const pushChunk = (bytes: Uint8Array) => {
    chunks.push(bytes);
    totalLen += bytes.length;
  };

  const pad4 = () => {
    const rem = totalLen % 4;
    if (rem !== 0) {
      pushChunk(new Uint8Array(4 - rem));
    }
  };

  const hex8 = (n: number) => (n >>> 0).toString(16).padStart(8, '0');

  let ino = 9001;
  const allEntries: CpioEntry[] = [
    ...entries,
    { name: 'TRAILER!!!', mode: 0, data: new Uint8Array(0) },
  ];

  for (const entry of allEntries) {
    const isTrailer = entry.name === 'TRAILER!!!';
    const nameBytes = encoder.encode(entry.name + '\0');
    const isDir = (entry.mode & 0o170000) === 0o040000;
    const nlink = isTrailer ? 1 : isDir ? 2 : 1;
    const headerStr =
      '070701' +
      hex8(isTrailer ? 0 : ino++) +
      hex8(entry.mode) +
      hex8(0) +
      hex8(0) +
      hex8(nlink) +
      hex8(0) +
      hex8(entry.data.length) +
      hex8(0) +
      hex8(0) +
      hex8(0) +
      hex8(0) +
      hex8(nameBytes.length) +
      hex8(0);

    pushChunk(encoder.encode(headerStr));
    pushChunk(nameBytes);
    pad4();
    if (entry.data.length > 0) {
      pushChunk(entry.data);
      pad4();
    }
  }

  const rem512 = totalLen % 512;
  if (rem512 !== 0) {
    pushChunk(new Uint8Array(512 - rem512));
  }

  const out = new Uint8Array(totalLen);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.length;
  }
  return out;
}

/**
 * Builds the Nobara 44 Official / KDE / GNOME multi-initrd CPIO overlay stored in Sectors 20..31
 * (byte offset 40,960, max 24,576 bytes), referenced by `/Fedora-Legal-README.txt` and loaded via:
 *   `initrd /images/pxeboot/initrd.img /Fedora-Legal-README.txt`
 *
 * Patches BOTH `/etc/calamares` and `/usr/share/calamares`, runs `aetheros-install-to-ssd.sh`
 * reliably before umount/unmount/finished (with `@@ROOT@@` + `/tmp/calamares-root-*` fallback),
 * replaces Nobara SDDM/Plasma/welcome branding on both Live & installed SSD, and keeps
 * `VERSION_ID="44"` + `ID_LIKE="nobara fedora"` so automatic `nobara-sync` / `dnf5` updates work.
 */
export function buildNobaraInitrdCpioSectors20To31(
  originUrl: string,
  distroName = 'AetherOS 24.11 Hybrid Pro'
): Uint8Array {
  const maxBytes = 12 * 2048; // 24,576 bytes (Sectors 20..31)
  const encoder = new TextEncoder();
  const safeOrigin = sanitizeOriginUrl(originUrl);
  const fullName = sanitizeOsLabel(distroName);
  const shortName = fullName.split(' ')[0] || 'AetherOS';
  const hostSlug = shortName.toLowerCase().replace(/[^a-z0-9-]/g, '') || 'aetheros';

  const compactHtml = buildStandaloneOfflineAetherHtml(safeOrigin, fullName)
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .join('\n');

  const pyqtSplashPy = [
    'import os,sys,subprocess as sp',
    'try:',
    ' from PyQt6.QtWidgets import QApplication,QWidget,QVBoxLayout,QHBoxLayout,QLabel,QPushButton;from PyQt6.QtCore import Qt;AC=Qt.AlignmentFlag.AlignCenter',
    'except Exception:',
    ' from PyQt5.QtWidgets import QApplication,QWidget,QVBoxLayout,QHBoxLayout,QLabel,QPushButton;from PyQt5.QtCore import Qt;AC=Qt.AlignCenter',
    'app=QApplication(sys.argv);w=QWidget();w.setWindowTitle("' + fullName + '");w.setStyleSheet("background:#050811;color:#f8fafc")',
    'l=QVBoxLayout(w);l.setAlignment(AC);l.setSpacing(10)',
    `for txt,st in [("${shortName} · CD-Tech","font-size:32px;font-weight:bold;color:#00f0ff"),("${fullName} · Securite Auto · Lyra IA","font-size:14px;color:#34d399")]: q=QLabel(txt);q.setAlignment(AC);q.setStyleSheet(st);l.addWidget(q)`,
    'r=QHBoxLayout();O="/usr/local/bin/aetheros-open.sh"',
    'def bt(t,c,f): b=QPushButton(t);b.setStyleSheet(f"background:{c};color:#fff;padding:9px 13px;border-radius:6px;font-weight:bold");b.clicked.connect(f);r.addWidget(b)',
    `bt("Bureau ${shortName}","#0284c7",lambda:sp.Popen([O,"http://127.0.0.1:3411/index.html"]))`,
    `bt("Cloud","#6366f1",lambda:sp.Popen([O,"${safeOrigin}"]))`,
    'bt("Xbox","#107c10",lambda:sp.Popen([O,"https://www.xbox.com/fr-FR/play"]))',
    'if os.path.exists("/usr/bin/calamares"):bt("Installer SSD","#d946ef",lambda:sp.Popen(["sh","-c","pkexec calamares||sudo -E calamares"]))',
    'bt("Bureau","#1e293b",lambda:w.showMinimized());l.addLayout(r);w.showFullScreen();sys.exit(app.exec())',
  ].join('\n');

  const injectScript = [
    '#!/bin/sh',
    'S=/sysroot; [ -d "$S/etc" ] || exit 0',
    'q(){ "$@" >/dev/null 2>&1 || true; }',
    'mkdir -p "$S/usr/share/aetheros" "$S/usr/share/wallpapers" "$S/usr/local/bin" "$S/etc/xdg/autostart" "$S/etc/skel/.config/autostart" "$S/usr/share/applications" "$S/etc/systemd/system/timers.target.wants" "$S/etc/sddm.conf.d" "$S/usr/share/sddm/themes/breeze"',
    'cat > "$S/etc/os-release" << "EOF"',
    `PRETTY_NAME="${fullName} (CD-Tech Hybrid)"`,
    `NAME="${shortName}"`,
    'VERSION_ID="44"',
    `VERSION="24.11 (${shortName})"`,
    `ID=${hostSlug}`,
    'ID_LIKE="nobara fedora"',
    `HOME_URL="${safeOrigin}"`,
    'EOF',
    'q cp "$S/etc/os-release" "$S/usr/lib/os-release"',
    `echo "${hostSlug}" > "$S/etc/hostname" 2>/dev/null || true`,
    'cat > "$S/usr/share/aetheros/index.html" << "EOF_HTML"',
    compactHtml,
    'EOF_HTML',
    'cat > "$S/usr/share/aetheros/splash.py" << "EOF_PY"',
    pyqtSplashPy,
    'EOF_PY',
    'cat > "$S/usr/share/wallpapers/aetheros.svg" << "EOF"',
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080"><rect width="1920" height="1080" fill="#060b1a"/><rect x="896" y="420" width="56" height="56" rx="6" fill="#00f0ff"/><rect x="964" y="420" width="56" height="56" rx="6" fill="#6366f1"/><rect x="896" y="488" width="56" height="56" rx="6" fill="#06b6d4"/><rect x="964" y="488" width="56" height="56" rx="6" fill="#d946ef"/><text x="960" y="605" fill="#00f0ff" font-family="sans-serif" font-size="36" font-weight="bold" text-anchor="middle">${shortName} · CD-Tech</text></svg>`,
    'EOF',
    'cat > "$S/usr/local/bin/aetheros-open.sh" << "EOF"',
    '#!/bin/sh',
    'U="${1:-http://127.0.0.1:3411/index.html}"',
    '[ -n "$WAYLAND_DISPLAY" ] && export MOZ_ENABLE_WAYLAND=1',
    'for b in brave-browser brave google-chrome chromium chromium-browser firefox; do',
    ' command -v "$b" >/dev/null 2>&1 || continue',
    ' case "$b" in *firefox*) exec "$b" --new-window "$U";; *) exec "$b" --new-window --no-first-run --disable-infobars --ozone-platform-hint=auto --app="$U";; esac',
    'done',
    'exec python3 /usr/share/aetheros/splash.py',
    'EOF',
    'cat > "$S/usr/local/bin/aetheros-autoupdate.sh" << "EOF"',
    '#!/bin/sh',
    'command -v nobara-sync >/dev/null 2>&1 && nobara-sync cli >/var/log/aetheros-update.log 2>&1 || dnf5 upgrade -y --security >/var/log/aetheros-update.log 2>&1 || true',
    'command -v ollama >/dev/null 2>&1 && ollama pull llama3.2 >/dev/null 2>&1 || true',
    'date -Iseconds > /usr/share/aetheros/lyra-last-sync.txt 2>/dev/null || true',
    'EOF',
    'printf "[Unit]\\nDescription=%s Auto-Security\\nAfter=network-online.target\\n[Service]\\nType=oneshot\\nExecStart=/usr/local/bin/aetheros-autoupdate.sh\\n" "' + shortName + '" > "$S/etc/systemd/system/aetheros-autoupdate.service"',
    'printf "[Unit]\\nDescription=Daily %s Update\\n[Timer]\\nOnCalendar=daily\\nPersistent=true\\n[Install]\\nWantedBy=timers.target\\n" "' + shortName + '" > "$S/etc/systemd/system/aetheros-autoupdate.timer"',
    'q ln -sf /etc/systemd/system/aetheros-autoupdate.timer "$S/etc/systemd/system/timers.target.wants/aetheros-autoupdate.timer"',
    'printf "[Desktop Entry]\\nType=Application\\nName=%s Win32 (.exe)\\nExec=wine %%f\\nMimeType=application/x-ms-dos-executable;application/x-msi;application/x-msdownload;\\n" "' + shortName + '" > "$S/usr/share/applications/aetheros-win32-runner.desktop"',
    'printf "[Desktop Entry]\\nType=Application\\nName=Xbox Game Pass\\nExec=/usr/local/bin/aetheros-open.sh https://www.xbox.com/fr-FR/play\\nCategories=Game;\\n" > "$S/usr/share/applications/aetheros-xbox.desktop"',
    'cat > "$S/usr/local/bin/aetheros-autostart.sh" << "EOF"',
    '#!/bin/sh',
    'pgrep -f "http.server 3411" >/dev/null 2>&1 || python3 -m http.server 3411 --bind 127.0.0.1 --directory /usr/share/aetheros >/dev/null 2>&1 &',
    'command -v ollama >/dev/null 2>&1 && (pgrep -x ollama >/dev/null 2>&1 || OLLAMA_ORIGINS="http://127.0.0.1:3411" nohup ollama serve >/dev/null 2>&1 &)',
    'plasma-apply-lookandfeel -a org.kde.breezedark.desktop 2>/dev/null || true',
    'plasma-apply-wallpaperimage /usr/share/wallpapers/aetheros.svg 2>/dev/null || true',
    'xdg-mime default aetheros-win32-runner.desktop application/x-ms-dos-executable application/x-msi application/x-msdownload 2>/dev/null || true',
    'sleep 2; pgrep -f "aetheros-open|splash.py" >/dev/null 2>&1 || nohup /usr/local/bin/aetheros-open.sh "http://127.0.0.1:3411/index.html" >/dev/null 2>&1 &',
    'EOF',
    'chmod +x "$S/usr/local/bin/aetheros-"*.sh',
    'printf "[Desktop Entry]\\nType=Application\\nName=%s\\nExec=/usr/local/bin/aetheros-autostart.sh\\nX-KDE-autostart-after=panel\\n" "' + fullName + '" > "$S/etc/xdg/autostart/aetheros.desktop"',
    'q cp "$S/etc/xdg/autostart/aetheros.desktop" "$S/etc/skel/.config/autostart/aetheros.desktop"',
    'printf "[General]\\nbackground=/usr/share/wallpapers/aetheros.svg\\ntype=image\\n" > "$S/usr/share/sddm/themes/breeze/theme.conf.user"',
    'cat > "$S/usr/local/bin/aetheros-install-to-ssd.sh" << "EOFSSD"',
    '#!/bin/sh',
    'R="$1"; [ -d "$R/etc" ] || for c in /tmp/calamares-root-*; do [ -d "$c/etc" ] && R="$c" && break; done',
    '[ -n "$R" ] && [ -d "$R/etc" ] || exit 0',
    'q(){ "$@" >/dev/null 2>&1 || true; }',
    'mkdir -p "$R/usr/share/aetheros" "$R/usr/share/wallpapers" "$R/usr/local/bin" "$R/etc/xdg/autostart" "$R/etc/skel/.config/autostart" "$R/usr/share/applications" "$R/etc/systemd/system/timers.target.wants" "$R/usr/share/sddm/themes/breeze"',
    'q cp /etc/os-release "$R/etc/os-release"; q cp /etc/os-release "$R/usr/lib/os-release"; q cp /etc/hostname "$R/etc/hostname"',
    'q cp -a /usr/share/aetheros/* "$R/usr/share/aetheros/"',
    'q cp /usr/share/wallpapers/aetheros.svg "$R/usr/share/wallpapers/aetheros.svg"',
    'for wp in "$R"/usr/share/wallpapers/Nobara*/contents/images/* "$R"/usr/share/wallpapers/Next/contents/images/* "$R"/usr/share/backgrounds/nobara*; do [ -e "$wp" ] && q cp /usr/share/wallpapers/aetheros.svg "$wp"; done',
    'q cp /usr/share/sddm/themes/breeze/theme.conf.user "$R/usr/share/sddm/themes/breeze/theme.conf.user"',
    'q cp /usr/local/bin/aetheros-*.sh "$R/usr/local/bin/"; q chmod +x "$R/usr/local/bin/aetheros-"*.sh',
    'q cp /etc/systemd/system/aetheros-autoupdate.* "$R/etc/systemd/system/"',
    'q ln -sf /etc/systemd/system/aetheros-autoupdate.timer "$R/etc/systemd/system/timers.target.wants/aetheros-autoupdate.timer"',
    'q cp /usr/share/applications/aetheros-*.desktop "$R/usr/share/applications/"',
    'q cp /etc/xdg/autostart/aetheros.desktop "$R/etc/xdg/autostart/aetheros.desktop"',
    'q cp /etc/xdg/autostart/aetheros.desktop "$R/etc/skel/.config/autostart/aetheros.desktop"',
    'q rm -f "$R"/etc/xdg/autostart/*nobara* "$R/etc/xdg/autostart/org.kde.plasma-welcome.desktop" "$R/etc/xdg/autostart/calamares.desktop"',
    '[ -f "$R/etc/plasmalogin.conf" ] && q sed -i "s|^Image=.*|Image=file:///usr/share/wallpapers/aetheros.svg|" "$R/etc/plasmalogin.conf"',
    'for d in "$R"/home/*; do',
    ' [ -d "$d" ] && [ "$(basename "$d")" != "liveuser" ] || continue',
    ' mkdir -p "$d/.config/autostart" "$d/Desktop"',
    ` q cp /etc/xdg/autostart/aetheros.desktop "$d/.config/autostart/"; q cp /etc/xdg/autostart/aetheros.desktop "$d/Desktop/${shortName}.desktop"`,
    ' q cp /usr/share/applications/aetheros-xbox.desktop "$d/Desktop/Xbox-Game-Pass.desktop"; q chmod +x "$d/Desktop/"*.desktop',
    ' q chroot "$R" chown -R 1000:1000 "/home/$(basename "$d")/.config" "/home/$(basename "$d")/Desktop"',
    'done',
    `[ -f "$R/etc/default/grub" ] && q sed -i "s/^GRUB_DISTRIBUTOR=.*/GRUB_DISTRIBUTOR=\\"${fullName}\\"/" "$R/etc/default/grub"`,
    'q chroot "$R" grub2-mkconfig -o /boot/grub2/grub.cfg',
    'q chroot "$R" restorecon -RF /etc/os-release /usr/share/aetheros /usr/local/bin /etc/xdg/autostart /etc/skel /etc/systemd/system /home',
    'exit 0',
    'EOFSSD',
    'chmod +x "$S/usr/local/bin/aetheros-install-to-ssd.sh"',
    'for CD in "$S/etc/calamares" "$S/usr/share/calamares"; do',
    ' [ -d "$CD" ] || continue',
    ` for BD in "$CD"/branding/nobara*/branding.desc; do [ -f "$BD" ] && q sed -i "s/Nobara Linux/${shortName}/g; s/Nobara/${shortName}/g; s/#292F34/#040710/g; s/#760da6/#00f0ff/g; s|/usr/share/calamares/branding/nobara_branding/nobara-logo.png|/usr/share/wallpapers/aetheros.svg|g" "$BD"; done`,
    ' mkdir -p "$CD/modules"',
    ' printf "---\\ndontChroot: true\\ntimeout: 120\\nscript:\\n    - \\"/usr/local/bin/aetheros-install-to-ssd.sh @@ROOT@@\\"\\n" > "$CD/modules/shellprocess_aetheros.conf"',
    ' for SP in "$CD"/modules/shellprocess*.conf; do [ -f "$SP" ] && [ "$SP" != "$CD/modules/shellprocess_aetheros.conf" ] && ! grep -q "aetheros-install-to-ssd" "$SP" && grep -q "dontChroot: *true" "$SP" && grep -q "^script:" "$SP" && q sed -i "/^script:/a\\    - \\"/usr/local/bin/aetheros-install-to-ssd.sh @@ROOT@@\\"" "$SP"; done',
    ' if [ -f "$CD/settings.conf" ] && ! grep -q "shellprocess@aetheros" "$CD/settings.conf"; then',
    `  q chroot "$S" python3 -c 'import re,sys;p=sys.argv[1];s=open(p).read();s=re.sub(r"(^instances:\\s*\\n([ ]*))",r"\\1- id: aetheros\\n\\2  module: shellprocess\\n\\2  config: shellprocess_aetheros.conf\\n\\2",s,1,re.M) if "instances:" in s else s+"\\ninstances:\\n- id: aetheros\\n  module: shellprocess\\n  config: shellprocess_aetheros.conf\\n";s2=re.sub(r"^([ ]*)- (umount|unmount)\\b",r"\\1- shellprocess@aetheros\\n\\1- \\2",s,1,re.M);s2=re.sub(r"^([ ]*)- bootloader\\b",r"\\1- bootloader\\n\\1- shellprocess@aetheros",s,1,re.M) if s2==s else s2;open(p,"w").write(s2)' "\${CD#\$S}/settings.conf"`,
    ' fi',
    'done',
    'q rm -f "$S"/etc/xdg/autostart/*nobara* "$S/etc/xdg/autostart/org.kde.plasma-welcome.desktop"',
    '[ -f "$S/etc/plasmalogin.conf" ] && q sed -i "s|^Image=.*|Image=file:///usr/share/wallpapers/aetheros.svg|" "$S/etc/plasmalogin.conf"',
    'if [ -d "$S/home/liveuser" ]; then',
    ' mkdir -p "$S/home/liveuser/.config/autostart" "$S/home/liveuser/Desktop"',
    ' q rm -f "$S/home/liveuser/.config/autostart/calamares.desktop"',
    ` q cp "$S/etc/xdg/autostart/aetheros.desktop" "$S/home/liveuser/.config/autostart/"; q cp "$S/etc/xdg/autostart/aetheros.desktop" "$S/home/liveuser/Desktop/${shortName}.desktop"`,
    ' q cp "$S/usr/share/applications/aetheros-xbox.desktop" "$S/home/liveuser/Desktop/Xbox-Game-Pass.desktop"; q chmod +x "$S/home/liveuser/Desktop/"*.desktop',
    ' q chown -R 1000:1000 "$S/home/liveuser/.config/autostart" "$S/home/liveuser/Desktop"',
    'fi',
    'exit 0',
    '',
  ].join('\n');

  const serviceUnit = [
    '[Unit]',
    `Description=${fullName} Hybrid Initrd Injector`,
    'DefaultDependencies=no',
    'After=initrd-root-fs.target initrd-fs.target sysroot.mount',
    'Before=initrd-switch-root.target initrd-switch-root.service',
    'ConditionPathExists=/sysroot/etc/os-release',
    '',
    '[Service]',
    'Type=oneshot',
    'ExecStart=/usr/local/bin/aetheros-initrd-inject.sh',
    'RemainAfterExit=yes',
    '',
  ].join('\n');

  const cpioBytes = buildNewcCpioArchive([
    { name: 'etc', mode: 0o040755, data: new Uint8Array(0) },
    { name: 'etc/systemd', mode: 0o040755, data: new Uint8Array(0) },
    { name: 'etc/systemd/system', mode: 0o040755, data: new Uint8Array(0) },
    {
      name: 'etc/systemd/system/initrd-switch-root.target.wants',
      mode: 0o040755,
      data: new Uint8Array(0),
    },
    { name: 'usr', mode: 0o040755, data: new Uint8Array(0) },
    { name: 'usr/local', mode: 0o040755, data: new Uint8Array(0) },
    { name: 'usr/local/bin', mode: 0o040755, data: new Uint8Array(0) },
    {
      name: 'usr/local/bin/aetheros-initrd-inject.sh',
      mode: 0o100755,
      data: encoder.encode(injectScript),
    },
    {
      name: 'etc/systemd/system/aetheros-inject.service',
      mode: 0o100644,
      data: encoder.encode(serviceUnit),
    },
    {
      name: 'etc/systemd/system/initrd-switch-root.target.wants/aetheros-inject.service',
      mode: 0o120777,
      data: encoder.encode('/etc/systemd/system/aetheros-inject.service'),
    },
  ]);

  if (cpioBytes.length > maxBytes) {
    throw new Error(`Hybrid CPIO payload (${cpioBytes.length}B) exceeds 24,576B limit`);
  }
  return cpioBytes;
}
