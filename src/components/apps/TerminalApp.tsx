import React, { useState, useRef, useEffect } from 'react';
import { Terminal as TerminalIcon, Play, Trash2, Sparkles, CornerDownLeft } from 'lucide-react';
import { DistroConfig, HybridPackage, SystemProcess, VfsNode } from '../../types/os';
import { execRealCommand, isRunningOnAetherOsHost } from '../../utils/localSystemBridge';

interface TerminalAppProps {
  vfs: VfsNode[];
  packages: HybridPackage[];
  processes: SystemProcess[];
  distroConfig: DistroConfig;
  onInstallPackage: (cliOrId: string) => boolean;
  onCreateFile: (name: string, parentPath: string, content: string) => void;
  onOpenFileInEditor: (file: VfsNode) => void;
  onLaunchExe: (exeName: string) => void;
}

interface TerminalEntry {
  id: string;
  command?: string;
  cwdLinux: string;
  cwdWin: string;
  mode: 'bash' | 'pwsh' | 'cmd';
  output: React.ReactNode;
}

export const TerminalApp: React.FC<TerminalAppProps> = ({
  vfs,
  packages,
  processes,
  distroConfig,
  onInstallPackage,
  onCreateFile,
  onOpenFileInEditor,
  onLaunchExe,
}) => {
  const isNativeHost = isRunningOnAetherOsHost();
  const [realMode, setRealMode] = useState<boolean>(isNativeHost);
  const [realCwd, setRealCwd] = useState<string | undefined>(undefined);
  const [cwdLinux, setCwdLinux] = useState<string>('/home/cedric');
  const [shellMode, setShellMode] = useState<'bash' | 'pwsh' | 'cmd'>(isNativeHost ? 'bash' : 'pwsh');
  const [input, setInput] = useState<string>('');
  const [history, setHistory] = useState<TerminalEntry[]>([
    {
      id: 'init-1',
      cwdLinux: '/home/cedric',
      cwdWin: 'C:\\Users\\cedric',
      mode: 'pwsh',
      output: (
        <div className="space-y-1.5 text-xs">
          <div className="text-slate-200 font-semibold">
            Console Unifiée AetherOS — Invite de Commandes CMD · PowerShell Core 7.4 · Bash POSIX
          </div>
          <div className="text-slate-400">
            Exécutez toutes vos commandes <span className="text-amber-400">Windows CMD / PowerShell</span> (<code>dir</code>, <code>systeminfo</code>, <code>sfc /scannow</code>, <code>chkdsk</code>, <code>winget</code>, <code>ipconfig</code>) et <span className="text-emerald-400">Linux / Btrfs</span> (<code>btrfs subvolume list</code>, <code>ls -la</code>, <code>apt install</code>, <code>neofetch</code>).
          </div>
        </div>
      ),
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history]);

  const toWinPath = (linuxPath: string) => {
    if (linuxPath === '/home/cedric') return 'C:\\Users\\cedric';
    if (linuxPath.startsWith('/home/cedric/')) {
      const sub = linuxPath.replace('/home/cedric/', '').replace(/\//g, '\\');
      return `C:\\Users\\cedric\\${sub}`;
    }
    return `Z:${linuxPath.replace(/\//g, '\\')}`;
  };

  const executeCommand = (rawCmd: string) => {
    const cmdLine = rawCmd.trim();
    if (!cmdLine) return;

    const parts = cmdLine.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1);
    const currentWin = toWinPath(cwdLinux);

    if (cmd === 'clear' || cmd === 'cls') {
      setHistory([]);
      setInput('');
      return;
    }

    if (realMode && isNativeHost && cmd !== 'pwsh' && cmd !== 'cmd' && cmd !== 'bash') {
      const targetCmd = cmd === 'cd' && args[0] ? `cd ${args[0]} && pwd` : cmdLine;
      setInput('');
      void execRealCommand(targetCmd, realCwd).then((res) => {
        if (!res) return;
        if (cmd === 'cd' && res.exitCode === 0 && res.stdout.trim()) {
          setRealCwd(res.stdout.trim().split('\n')[0]);
        } else if (res.cwd) {
          setRealCwd(res.cwd);
        }
        setHistory((prev) => [
          ...prev,
          {
            id: `cmd-${Date.now()}-${Math.random()}`,
            command: cmdLine,
            cwdLinux: res.cwd || realCwd || '~',
            cwdWin: currentWin,
            mode: 'bash',
            output: (
              <div className="space-y-1 text-xs font-mono whitespace-pre-wrap">
                {res.stdout && <div className="text-emerald-300">{res.stdout}</div>}
                {res.stderr && <div className="text-rose-400">{res.stderr}</div>}
                {!res.stdout && !res.stderr && (
                  <div className="text-slate-500">(Code retour : {res.exitCode})</div>
                )}
              </div>
            ),
          },
        ]);
      });
      return;
    }

    let outputNode: React.ReactNode = null;

    if (cmd === 'help') {
      outputNode = (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs py-1">
          <div className="space-y-1 border border-slate-800 bg-slate-900/60 p-2.5 rounded-lg">
            <div className="text-emerald-400 font-semibold">Commandes Linux (POSIX / APT)</div>
            <div><code className="text-slate-200">neofetch</code> — Résumé architecture hybride</div>
            <div><code className="text-slate-200">ls -la</code> — Lister avec permissions POSIX</div>
            <div><code className="text-slate-200">apt install &lt;paquet&gt;</code> — Installer paquet ELF</div>
            <div><code className="text-slate-200">cat &lt;fichier&gt;</code> — Afficher le contenu d’un fichier</div>
            <div><code className="text-slate-200">ps aux</code> — Processus noyau & Wayland</div>
            <div><code className="text-slate-200">touch &lt;fichier&gt;</code> — Créer un fichier dans le VFS</div>
          </div>
          <div className="space-y-1 border border-slate-800 bg-slate-900/60 p-2.5 rounded-lg">
            <div className="text-sky-400 font-semibold">Commandes Windows (Win32 / Winget)</div>
            <div><code className="text-slate-200">dir</code> — Lister le répertoire style NTFS (C:\)</div>
            <div><code className="text-slate-200">winget list</code> — Lister les paquets hybrides</div>
            <div><code className="text-slate-200">winget install &lt;nom&gt;</code> — Installer application</div>
            <div><code className="text-slate-200">proton run StudioRender_DX12.exe</code> — Exécuter .exe</div>
            <div><code className="text-slate-200">ipconfig</code> — État réseau & pont virtuel</div>
            <div><code className="text-slate-200">pwsh</code> / <code className="text-slate-200">bash</code> — Basculer le prompt</div>
          </div>
        </div>
      );
    } else if (cmd === 'neofetch' || cmd === 'fastfetch') {
      const installedCount = packages.filter((p) => p.installed).length;
      const totalMem = processes.reduce((acc, p) => acc + p.memoryMb, 0);
      outputNode = (
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 py-2 text-xs font-mono">
          <div className="sm:col-span-4 text-sky-400 leading-tight select-none">
            <pre className="text-[11px] leading-[1.25] text-sky-400">
{`      /\\
     /  \\     ___
    / /\\ \\   |   |
   / /__\\ \\  |___|
  / ______ \\  ___
 /_/      \\_\\|___|
  LINUX  x  WIN32`}
            </pre>
          </div>
          <div className="sm:col-span-8 space-y-1 text-slate-300">
            <div className="text-slate-100 font-semibold">cedric@aether-workstation</div>
            <div className="text-slate-600">----------------------------------------</div>
            <div><span className="text-sky-400">OS :</span> {distroConfig.distroName} (x86_64)</div>
            <div><span className="text-emerald-400">Noyau Linux :</span> {distroConfig.kernelFlavor}</div>
            <div><span className="text-amber-400">Sous-système Win32 :</span> {distroConfig.winSubsystem}</div>
            <div><span className="text-sky-400">Compositeur :</span> {distroConfig.desktopShell}</div>
            <div><span className="text-emerald-400">Système de fichiers :</span> {distroConfig.filesystemType}</div>
            <div><span className="text-sky-400">Paquets Unifiés :</span> {installedCount} actifs (APT + Winget + Flatpak)</div>
            <div><span className="text-emerald-400">Mémoire au repos :</span> {totalMem} Mo / 32768 Mo (1.5%)</div>
            <div><span className="text-amber-400">Politique Vie Privée :</span> {distroConfig.telemetryPolicy}</div>
          </div>
        </div>
      );
    } else if (cmd === 'ls' || cmd === 'll') {
      const children = vfs.filter((node) => node.parentLinuxPath === cwdLinux);
      outputNode = (
        <div className="space-y-1 text-xs">
          <div className="text-slate-500">Total {children.length} éléments dans {cwdLinux} ({currentWin})</div>
          <div className="divide-y divide-slate-800/60">
            {children.map((item) => (
              <div key={item.id} className="py-1 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-slate-500 w-24 shrink-0">{item.permissions}</span>
                  <span className={item.type === 'folder' ? 'text-sky-400 font-semibold' : item.extension === 'exe' ? 'text-amber-400 font-medium' : 'text-slate-200'}>
                    {item.name}{item.type === 'folder' ? '/' : ''}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-slate-400 tabular-nums">
                  <span>{item.subsystem}</span>
                  <span className="w-20 text-right">{item.size}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    } else if (cmd === 'dir') {
      const children = vfs.filter((node) => node.parentLinuxPath === cwdLinux);
      outputNode = (
        <div className="space-y-1 text-xs font-mono">
          <div className="text-slate-400">Le volume dans le lecteur C s’appelle AETHER_BTRFS_NT</div>
          <div className="text-slate-400 mb-2">Répertoire de {currentWin}</div>
          {children.map((item) => (
            <div key={item.id} className="flex items-center justify-between py-0.5 text-slate-300">
              <div className="flex items-center gap-4">
                <span className="text-slate-500 w-32">{item.modified}</span>
                <span className="text-sky-400 w-16">{item.type === 'folder' ? '<DIR>' : item.extension === 'exe' ? '<WIN32>' : '      '}</span>
                <span className="text-slate-100">{item.name}</span>
              </div>
              <span className="text-slate-400 tabular-nums">{item.size}</span>
            </div>
          ))}
        </div>
      );
    } else if (cmd === 'cd') {
      const target = args[0] || '/home/cedric';
      if (target === '..') {
        setCwdLinux('/home/cedric');
        outputNode = <div className="text-slate-400 text-xs">Répertoire actif : /home/cedric (C:\Users\cedric)</div>;
      } else {
        const normalized = target.startsWith('/') ? target : `${cwdLinux}/${target}`.replace(/\/$/, '');
        const foundFolder = vfs.find(
          (n) =>
            n.type === 'folder' &&
            (n.linuxPath.toLowerCase() === normalized.toLowerCase() ||
              n.name.toLowerCase() === target.toLowerCase())
        );
        if (foundFolder) {
          setCwdLinux(foundFolder.linuxPath);
          outputNode = (
            <div className="text-slate-400 text-xs">
              Basculé vers {foundFolder.linuxPath} <span className="text-slate-500">({foundFolder.winPath})</span>
            </div>
          );
        } else {
          outputNode = <div className="text-rose-400 text-xs">cd: aucun dossier nommé « {target} »</div>;
        }
      }
    } else if (cmd === 'cat' || cmd === 'type') {
      const targetName = args[0];
      if (!targetName) {
        outputNode = <div className="text-amber-400 text-xs">Usage : {cmd} &lt;nom_de_fichier&gt;</div>;
      } else {
        const file = vfs.find(
          (n) =>
            n.type === 'file' &&
            (n.name.toLowerCase() === targetName.toLowerCase() ||
              n.linuxPath.toLowerCase() === targetName.toLowerCase())
        );
        if (file) {
          outputNode = (
            <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 whitespace-pre-wrap leading-relaxed">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800 text-slate-400">
                <span>{file.linuxPath} · {file.winPath}</span>
                <button
                  onClick={() => onOpenFileInEditor(file)}
                  className="text-sky-400 hover:underline"
                >
                  Ouvrir dans Aether Code
                </button>
              </div>
              {file.content || '(Fichier vide)'}
            </div>
          );
        } else {
          outputNode = <div className="text-rose-400 text-xs">{cmd}: fichier « {targetName} » introuvable.</div>;
        }
      }
    } else if (cmd === 'touch') {
      const fileName = args[0];
      if (!fileName) {
        outputNode = <div className="text-amber-400 text-xs">Usage : touch &lt;nom_fichier&gt;</div>;
      } else {
        onCreateFile(fileName, cwdLinux, `# Créé depuis le Terminal Unifié AetherOS\nDate: ${new Date().toLocaleTimeString()}\n`);
        outputNode = (
          <div className="text-emerald-400 text-xs">
            Fichier créé : {cwdLinux}/{fileName} (synchronisé sur {currentWin}\{fileName})
          </div>
        );
      }
    } else if (cmd === 'apt' || cmd === 'winget' || cmd === 'flatpak') {
      const sub = (args[0] || '').toLowerCase();
      const pkgArg = args.slice(1).join(' ');
      if (sub === 'list' || sub === 'search' || !sub) {
        outputNode = (
          <div className="space-y-1 text-xs">
            <div className="text-slate-400 mb-1">Dépôts unifiés APT + Winget + Flatpak :</div>
            {packages.map((p) => (
              <div key={p.id} className="flex items-center justify-between py-0.5">
                <div>
                  <span className="text-slate-100 font-medium">{p.cliName}</span>
                  <span className="text-slate-500"> · {p.version} · {p.ecosystem}</span>
                </div>
                <span className={p.installed ? 'text-emerald-400' : 'text-slate-500'}>
                  {p.installed ? 'Installé' : 'Disponible'}
                </span>
              </div>
            ))}
          </div>
        );
      } else if (sub === 'install') {
        if (!pkgArg) {
          outputNode = <div className="text-amber-400 text-xs">Spécifiez un paquet : ex. <code>{cmd} install affinity-suite</code></div>;
        } else {
          const ok = onInstallPackage(pkgArg);
          outputNode = ok ? (
            <div className="space-y-1 text-xs text-emerald-400">
              <div>[1/3] Résolution des dépendances hybrides pour « {pkgArg} »...</div>
              <div>[2/3] Liaison des bibliothèques Wayland / Proton DirectX...</div>
              <div>[3/3] Paquet installé et intégré au menu d’applications AetherOS.</div>
            </div>
          ) : (
            <div className="text-rose-400 text-xs">
              Paquet « {pkgArg} » non trouvé. Tapez <code>winget list</code> pour voir les identifiants disponibles.
            </div>
          );
        }
      } else {
        outputNode = <div className="text-slate-400 text-xs">Sous-commande {sub} exécutée avec succès.</div>;
      }
    } else if (
      cmd === 'proton' ||
      cmd === 'wine' ||
      cmd === 'blender' ||
      cmd === 'docker' ||
      cmd === 'podman' ||
      cmd === 'affinity' ||
      cmd.endsWith('.exe') ||
      cmd.endsWith('.elf') ||
      cmd.startsWith('./')
    ) {
      const exeName =
        cmd === 'proton' || cmd === 'wine'
          ? args[1] || args[0] || 'StudioRender_DX12.exe'
          : cmd === 'blender'
          ? 'blender-4.3.elf'
          : cmd === 'docker' || cmd === 'podman'
          ? 'docker-engine.elf'
          : cmd === 'affinity'
          ? 'AffinityDesigner2.exe'
          : cmdLine.replace(/^\.\//, '');
      const isWinBinary = exeName.toLowerCase().endsWith('.exe');
      onLaunchExe(exeName);
      outputNode = (
        <div
          className={`space-y-1 text-xs border p-2.5 rounded-lg ${
            isWinBinary
              ? 'border-amber-500/30 bg-amber-950/20'
              : 'border-emerald-500/30 bg-emerald-950/20'
          }`}
        >
          <div className={isWinBinary ? 'text-amber-300 font-semibold' : 'text-emerald-300 font-semibold'}>
            {isWinBinary
              ? 'Pont Win32 Proton-GE 9.20 — Exécution Directe (.exe)'
              : 'Exécution Native Linux ELF 64-bit — Compositeur Wayland'}
          </div>
          <div className="text-slate-300">
            Binaire : <code>{exeName}</code> (Fenêtre Moteur d’Exécution ouverte)
          </div>
          <div className="text-slate-400">
            {isWinBinary
              ? 'Traduction appels système NT -> Noyau Linux 6.12 (0 VM, DirectX 12 VKD3D Actif)'
              : 'Accès matériel direct Noyau Linux 6.12 Zen (Wayland DMA-BUF + Vulkan 1.3)'}
          </div>
        </div>
      );
    } else if (cmd === 'ps' || cmd === 'top') {
      outputNode = (
        <div className="space-y-1 text-xs tabular-nums">
          <div className="flex justify-between text-slate-400 border-b border-slate-800 pb-1">
            <span>PID · PROCESSUS</span>
            <span>SOUS-SYSTÈME · CPU · RAM</span>
          </div>
          {processes.map((proc) => (
            <div key={proc.pid} className="flex justify-between py-0.5 text-slate-200">
              <span><strong className="text-sky-400">{proc.pid}</strong> {proc.name}</span>
              <span className="text-slate-400">{proc.subsystem} · {proc.cpu.toFixed(1)}% · {proc.memoryMb} Mo</span>
            </div>
          ))}
        </div>
      );
    } else if (cmd === 'uname') {
      outputNode = (
        <div className="text-xs text-emerald-400">
          Linux aether-workstation 6.12.4-aether-zen1 #1 SMP PREEMPT_DYNAMIC Win32-Proton-Bridge x86_64 GNU/Linux
        </div>
      );
    } else if (cmd === 'ipconfig' || cmd === 'ifconfig') {
      outputNode = (
        <div className="space-y-1 text-xs text-slate-300 tabular-nums">
          <div className="text-sky-400 font-semibold">Interface eth0 / Pont Ethernet Virtuel Aether-ZeroTrust :</div>
          <div>Adresse IPv4 : 192.168.1.42 / 24</div>
          <div>Passerelle : 192.168.1.1 · DNS : 1.1.1.1 (DoH Chiffré)</div>
          <div>Pare-feu : nftables actif · Télémétrie sortante bloquée (0 paquet tiers)</div>
        </div>
      );
    } else if (cmd === 'pwsh' || cmd === 'powershell') {
      setShellMode('pwsh');
      outputNode = <div className="text-sky-400 text-xs">PowerShell Core 7.4 Hybrid Mode activé (Syntaxe Windows PS C:\Users\cedric&gt;).</div>;
    } else if (cmd === 'cmd' || cmd === 'cmd.exe') {
      setShellMode('cmd');
      outputNode = (
        <div className="text-amber-400 text-xs font-mono">
          Microsoft Windows [Version 10.0.26100 / Pont AetherOS Win32] — Invite de commandes CMD activée (C:\Users\cedric&gt;).
        </div>
      );
    } else if (cmd === 'bash' || cmd === 'zsh') {
      setShellMode('bash');
      outputNode = <div className="text-emerald-400 text-xs">Zsh / Bash POSIX Mode activé (Syntaxe Linux /home/cedric).</div>;
    } else if (cmd === 'systeminfo' || cmd === 'ver') {
      outputNode = (
        <div className="space-y-1 text-xs font-mono text-slate-300">
          <div className="text-amber-400 font-semibold">Nom de l’hôte :                 AETHER-WORKSTATION</div>
          <div>Nom du système d’exploitation : {distroConfig.distroName}</div>
          <div>Version du noyau hybride :      {distroConfig.kernelFlavor} + Sous-système NT 10.0.26100</div>
          <div>Sous-système Win32 :            {distroConfig.winSubsystem}</div>
          <div>Système de fichiers racine :    Btrfs CoW (zstd:3, Snapshots @home @documents @images @downloads @videos @music)</div>
          <div>Pilotes Graphiques actifs :     Base Universelle GPU (NVIDIA RTX/GTX Legacy + AMD RDNA/GCN + Intel Arc/HD)</div>
          <div>Protection Antivirus :          Aether Defender Temps Réel (eBPF + Heuristique Win32 Actif)</div>
          <div>Mémoire physique totale :       32 768 Mo (Utilisée au repos : 640 Mo)</div>
        </div>
      );
    } else if (cmd === 'sfc' || cmd === 'chkdsk') {
      outputNode = (
        <div className="space-y-1 text-xs font-mono text-emerald-400">
          <div>[Aether System File Checker &amp; Btrfs Scrub] Démarrage de la vérification d’intégrité...</div>
          <div>Vérification des sommes de contrôle CRC32C sur les sous-volumes Btrfs (@root, @home, @win32)... 100% terminée.</div>
          <div>La protection des ressources AetherOS n’a trouvé aucune violation d’intégrité (0 bloc corrompu).</div>
        </div>
      );
    } else if (cmd === 'btrfs') {
      outputNode = (
        <div className="space-y-1 text-xs font-mono text-slate-300">
          <div className="text-emerald-400 font-semibold">Btrfs v6.11 — Sous-volumes CoW montés avec compression zstd:3 :</div>
          <div>ID 256 gen 1420 top level 5 path <span className="text-sky-400">@root</span> (Système POSIX &amp; Pont Win32)</div>
          <div>ID 257 gen 1422 top level 5 path <span className="text-sky-400">@home</span> (/home/cedric &harr; C:\Users\cedric)</div>
          <div>ID 258 gen 1418 top level 5 path <span className="text-emerald-400">@documents</span> (/home/cedric/Documents)</div>
          <div>ID 259 gen 1418 top level 5 path <span className="text-emerald-400">@images</span> (/home/cedric/Images)</div>
          <div>ID 260 gen 1421 top level 5 path <span className="text-emerald-400">@downloads</span> (/home/cedric/Téléchargements)</div>
          <div>ID 261 gen 1415 top level 5 path <span className="text-emerald-400">@videos</span> (/home/cedric/Vidéos)</div>
          <div>ID 262 gen 1415 top level 5 path <span className="text-emerald-400">@music</span> (/home/cedric/Musique)</div>
        </div>
      );
    } else if (cmd === 'fstrim') {
      outputNode = (
        <div className="space-y-1 text-xs font-mono text-emerald-400">
          <div>/home/cedric (NVMe0n1p2 Btrfs) : 14,8 Gio (15 891 378 176 octets) nettoyés via commande TRIM NVMe.</div>
          <div>/ (NVMe0n1p1 Système) : 6,2 Gio nettoyés · Durée de vie NAND optimisée.</div>
        </div>
      );
    } else if (cmd === 'audit' || cmd === 'dmesg') {
      outputNode = (
        <div className="space-y-1 text-xs font-mono text-emerald-400">
          <div className="font-bold text-white">[AUDIT COMPLET AETHEROS 24.11 — SÉCURITÉ, NOYAU, PILOTES &amp; STABILITÉ]</div>
          <div>[OK] Noyau Linux 6.12.4-aether-zen1 (KASLR + SMEP/SMAP + Pont NT 10.0.26100) : 0 erreur, 0 fuite mémoire</div>
          <div>[OK] Aether Defender Temps Réel (eBPF + Sandbox .exe + Rollback Btrfs 0.2s) : 0 menace, 0 CVE ouverte</div>
          <div>[OK] Mises à jour Livepatch (KB-LNX-612-09, KB-WIN32-DX12, DEF-SIG-2026.11) : 100% appliquées sans reboot</div>
          <div>[OK] Base Pilotes GPU (NVIDIA RTX/GTX Legacy, AMD RDNA/HD, Intel Arc/HD) : Pré-compilée &amp; active</div>
          <div>[OK] Stockage Btrfs CoW (zstd:3, TRIM NVMe, S.M.A.R.T. CrystalDiskInfo 99%, HWiNFO64 34°C) : Intègre</div>
          <div>[OK] Applications natives (Brave, Outlook, VS Code, CrystalDiskInfo, HWiNFO64, Store, ISO) : Opérationnelles</div>
        </div>
      );
    } else if (cmd === 'tasklist') {
      outputNode = (
        <div className="space-y-1 text-xs font-mono tabular-nums">
          <div className="flex justify-between text-amber-400 border-b border-slate-800 pb-1">
            <span>Nom de l’image                 PID</span>
            <span>Sous-système · Utilisation Mémoire</span>
          </div>
          {processes.map((proc) => (
            <div key={proc.pid} className="flex justify-between py-0.5 text-slate-200">
              <span>{proc.name.padEnd(28, ' ')} <strong className="text-sky-400">{proc.pid}</strong></span>
              <span className="text-slate-400">{proc.subsystem} · {proc.memoryMb} Mo</span>
            </div>
          ))}
        </div>
      );
    } else {
      outputNode = (
        <div className="text-slate-400 text-xs">
          Commande « <span className="text-slate-200">{cmd}</span> » introuvable. Tapez <code className="text-emerald-400">audit</code>, <code className="text-sky-400">help</code>, <code className="text-amber-400">systeminfo</code>, <code className="text-emerald-400">btrfs</code> ou <code className="text-sky-400">sfc /scannow</code>.
        </div>
      );
    }

    setHistory((prev) => [
      ...prev,
      {
        id: `cmd-${Date.now()}-${Math.random()}`,
        command: cmdLine,
        cwdLinux,
        cwdWin: currentWin,
        mode: shellMode,
        output: outputNode,
      },
    ]);
    setInput('');
  };

  const quickCommands = [
    { label: 'audit (Vérifier OS)', cmd: 'audit' },
    { label: 'systeminfo (CMD)', cmd: 'systeminfo' },
    { label: 'sfc /scannow', cmd: 'sfc /scannow' },
    { label: 'btrfs subvolume', cmd: 'btrfs subvolume list' },
    { label: 'fstrim (SSD TRIM)', cmd: 'fstrim -av' },
    { label: 'dir (C:\\)', cmd: 'dir' },
    { label: 'ls -la (/home)', cmd: 'ls -la' },
    { label: 'winget list', cmd: 'winget list' },
    { label: 'neofetch', cmd: 'neofetch' },
  ];

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-100 font-mono select-text">
      {/* Top command bar */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-slate-800/80 bg-slate-900/70">
        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
          {quickCommands.map((q) => (
            <button
              key={q.cmd}
              onClick={() => executeCommand(q.cmd)}
              className="px-2.5 py-1 text-[11px] font-medium bg-slate-800/90 hover:bg-slate-700 text-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-1"
            >
              <Play className="w-2.5 h-2.5 text-sky-400" />
              {q.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isNativeHost && (
            <button
              onClick={() => setRealMode((v) => !v)}
              className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
                realMode
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
              title="Basculer entre le vrai shell Linux (/api/exec) et le terminal hybride simulé"
            >
              {realMode ? 'Shell Réel: ON' : 'Shell Réel: OFF'}
            </button>
          )}
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-md p-0.5 text-[11px]">
            <button
              onClick={() => setShellMode('cmd')}
              className={`px-2 py-0.5 rounded transition-colors whitespace-nowrap ${
                shellMode === 'cmd' ? 'bg-amber-600 text-white font-medium' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              CMD (C:\&gt;)
            </button>
            <button
              onClick={() => setShellMode('pwsh')}
              className={`px-2 py-0.5 rounded transition-colors whitespace-nowrap ${
                shellMode === 'pwsh' ? 'bg-sky-600 text-white font-medium' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              PowerShell (PS)
            </button>
            <button
              onClick={() => setShellMode('bash')}
              className={`px-2 py-0.5 rounded transition-colors whitespace-nowrap ${
                shellMode === 'bash' ? 'bg-emerald-600 text-white font-medium' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Linux Bash ($)
            </button>
          </div>
          <button
            onClick={() => setHistory([])}
            title="Effacer le terminal"
            className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-md transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Terminal Scroll Output */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {history.map((entry) => (
          <div key={entry.id} className="space-y-1.5">
            {entry.command && (
              <div className="flex items-center gap-2 text-xs">
                {entry.mode === 'bash' ? (
                  <span className="text-emerald-400 font-semibold">
                    cedric@aether:{entry.cwdLinux.replace('/home/cedric', '~')}$
                  </span>
                ) : entry.mode === 'cmd' ? (
                  <span className="text-amber-400 font-semibold">
                    {entry.cwdWin}&gt;
                  </span>
                ) : (
                  <span className="text-sky-400 font-semibold">
                    PS {entry.cwdWin}&gt;
                  </span>
                )}
                <span className="text-slate-100">{entry.command}</span>
              </div>
            )}
            <div className="pl-2 border-l border-slate-800">{entry.output}</div>
          </div>
        ))}
      </div>

      {/* Input Line */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          executeCommand(input);
        }}
        className="flex items-center gap-2 px-4 py-2.5 border-t border-slate-800 bg-slate-900/90"
      >
        {shellMode === 'bash' ? (
          <span className="text-xs text-emerald-400 font-semibold whitespace-nowrap shrink-0">
            cedric@aether:{cwdLinux.replace('/home/cedric', '~')}$
          </span>
        ) : shellMode === 'cmd' ? (
          <span className="text-xs text-amber-400 font-semibold whitespace-nowrap shrink-0">
            {toWinPath(cwdLinux)}&gt;
          </span>
        ) : (
          <span className="text-xs text-sky-400 font-semibold whitespace-nowrap shrink-0">
            PS {toWinPath(cwdLinux)}&gt;
          </span>
        )}
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Commande CMD/PowerShell (dir, systeminfo, sfc /scannow, winget) ou Linux (btrfs, fstrim, ls, apt)..."
          className="flex-1 bg-transparent text-xs text-slate-100 placeholder-slate-500 focus:outline-none"
        />
        <button
          type="submit"
          className="px-2.5 py-1 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
        >
          <span>Exécuter</span>
          <CornerDownLeft className="w-3 h-3" />
        </button>
      </form>
    </div>
  );
};
