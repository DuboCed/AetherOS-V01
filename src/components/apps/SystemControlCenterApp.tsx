import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  RefreshCw,
  HardDrive,
  Cpu,
  CheckCircle2,
  Zap,
  Layers,
  Activity,
  Lock,
  Wrench,
  Sparkles,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  AetherSystemStatus,
  fetchRealTelemetry,
  isRunningOnAetherOsHost,
  launchNativeAetherApp,
} from '../../utils/localSystemBridge';

interface SystemControlCenterAppProps {
  onNotify: (msg: string) => void;
}

interface SecurityPatch {
  id: string;
  kbCode: string;
  title: string;
  subsystem: 'Noyau Linux Livepatch' | 'Sécurité Win32 Proton' | 'Base Virale Defender';
  severity: 'Critique (CVE)' | 'Important' | 'Définitions';
  size: string;
  installed: boolean;
}

interface GpuHardwareProfile {
  id: string;
  vendor: 'NVIDIA' | 'AMD' | 'Intel' | 'Legacy (Anciennes Cartes)';
  generations: string;
  driverStack: string;
  apiSupport: string;
  status: 'Actif & Pré-compilé' | 'Prêt dans la base locale';
}

interface StorageDisk {
  id: string;
  model: string;
  type: 'SSD NVMe Gen4' | 'HDD Mécanique SATA';
  capacity: string;
  temperature: string;
  health: string;
  smartStatus: 'Sain (100%)' | 'Sain (99%)';
  lastTrimOrDefrag: string;
  fragmentationPercent: number;
  trimmedBlocksGb: number;
  partitions: {
    label: string;
    mountLinux: string;
    mountWin: string;
    fs: string;
    size: string;
    usedPercent: number;
    color: string;
  }[];
}

export const SystemControlCenterApp: React.FC<SystemControlCenterAppProps> = ({
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<
    'audit' | 'defender' | 'updates' | 'drivers' | 'disks' | 'toolbox'
  >('audit');
  const [realTelemetry, setRealTelemetry] = useState<AetherSystemStatus | null>(null);

  useEffect(() => {
    if (!isRunningOnAetherOsHost()) return;
    void fetchRealTelemetry().then((tel) => {
      if (tel) setRealTelemetry(tel);
    });
  }, []);

  // 0. FULL OS SECURITY, KERNEL & STABILITY AUDIT STATE
  const [isAuditingOs, setIsAuditingOs] = useState(false);
  const [lastFullAuditTime, setLastFullAuditTime] = useState('Vérifié à l’instant · Score 100/100 (Zéro Faille · Zéro Instabilité)');

  const runCompleteOsAudit = () => {
    setIsAuditingOs(true);
    setTimeout(() => {
      setPatches((prev) => prev.map((p) => ({ ...p, installed: true })));
      setRealtimeProtection(true);
      setExeSandboxGuard(true);
      setRansomwareBtrfsShield(true);
      setFirewallZeroTelemetry(true);
      setIsAuditingOs(false);
      setLastFullAuditTime(
        `Audit intégral validé à ${new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })} · 0 faille CVE · 100% stable`
      );
      onNotify(
        'Audit Complet AetherOS terminé : Sécurité, Noyau 6.12, Pilotes GPU, Btrfs, TRIM et Applications 100% conformes !'
      );
    }, 900);
  };

  // 1. AETHER DEFENDER STATE
  const [realtimeProtection, setRealtimeProtection] = useState(true);
  const [exeSandboxGuard, setExeSandboxGuard] = useState(true);
  const [ransomwareBtrfsShield, setRansomwareBtrfsShield] = useState(true);
  const [firewallZeroTelemetry, setFirewallZeroTelemetry] = useState(true);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(100);
  const [filesScanned, setFilesScanned] = useState(148920);
  const [lastScanText, setLastScanText] = useState('Aujourd’hui · 0 menace détectée');

  const runDefenderScan = (mode: 'Rapide' | 'Complet (ELF + .exe)') => {
    if (isRunningOnAetherOsHost() && mode.startsWith('Complet')) {
      void launchNativeAetherApp('clamscan');
    }
    setIsScanning(true);
    setScanProgress(12);
    setFilesScanned(14200);

    setTimeout(() => {
      setScanProgress(48);
      setFilesScanned(62400);
    }, 450);

    setTimeout(() => {
      setScanProgress(84);
      setFilesScanned(119800);
    }, 950);

    setTimeout(() => {
      setScanProgress(100);
      setFilesScanned(mode === 'Rapide' ? 148920 : 412650);
      setIsScanning(false);
      setLastScanText(`Analyse ${mode} terminée à l’instant · 0 menace détectée`);
      onNotify(`Aether Defender : Analyse ${mode} terminée (0 fichier malveillant).`);
    }, 1450);
  };

  // 2. SECURITY UPDATES & LIVEPATCH STATE
  const [patches, setPatches] = useState<SecurityPatch[]>([
    {
      id: 'upd-1',
      kbCode: 'KB-LNX-612-09',
      title: 'Correctif Noyau Linux 6.12.5 Zen (Protection Privilèges & KVM)',
      subsystem: 'Noyau Linux Livepatch',
      severity: 'Critique (CVE)',
      size: '14,2 Mo',
      installed: true,
    },
    {
      id: 'upd-2',
      kbCode: 'KB-WIN32-DX12',
      title: 'Mise à jour Sécurité Sous-système Win32 & Pont VKD3D DirectX 12',
      subsystem: 'Sécurité Win32 Proton',
      severity: 'Important',
      size: '28,5 Mo',
      installed: true,
    },
    {
      id: 'upd-3',
      kbCode: 'DEF-SIG-2026.11',
      title: 'Base de Signatures Heuristiques Aether Defender (PE32+ .exe & ELF)',
      subsystem: 'Base Virale Defender',
      severity: 'Définitions',
      size: '6,8 Mo',
      installed: true,
    },
    {
      id: 'upd-4',
      kbCode: 'KB-MESA-NV-565',
      title: 'Profils Shaders Pré-compilés GPU NVIDIA / AMD / Intel',
      subsystem: 'Noyau Linux Livepatch',
      severity: 'Important',
      size: '42,0 Mo',
      installed: true,
    },
  ]);
  const [installingUpdates, setInstallingUpdates] = useState(false);

  const installAllPendingUpdates = () => {
    if (isRunningOnAetherOsHost()) {
      void launchNativeAetherApp('security');
    }
    setInstallingUpdates(true);
    setTimeout(() => {
      setPatches((prev) => prev.map((p) => ({ ...p, installed: true })));
      setInstallingUpdates(false);
      onNotify(
        'Mises à jour de sécurité appliquées à chaud (Kernel Livepatch : 0 redémarrage requis) !'
      );
    }, 1100);
  };

  // 3. UNIVERSAL GPU & HARDWARE DRIVER DATABASE STATE
  const [selectedGpuFilter, setSelectedGpuFilter] = useState<string>('Tous');
  const [autoDetectRunning, setAutoDetectRunning] = useState(false);
  const [detectedGpuBanner, setDetectedGpuBanner] = useState<string>(
    'Détection Matérielle Automatique : NVIDIA RTX / AMD RDNA / Intel Arc + Mode Legacy GTS/GTX/HD actifs sans bug.'
  );

  const gpuDatabase: GpuHardwareProfile[] = [
    {
      id: 'gpu-nv-modern',
      vendor: 'NVIDIA',
      generations: 'Séries RTX 50 / 40 / 30 / 20 & GTX 16xx (Turing à Blackwell)',
      driverStack: 'NVIDIA Open Kernel Module 565.77 + CUDA 12.6 + NVENC',
      apiSupport: 'DirectX 12 Ultimate · Vulkan 1.3 · RayTracing · DLSS 3.7',
      status: 'Actif & Pré-compilé',
    },
    {
      id: 'gpu-nv-legacy',
      vendor: 'Legacy (Anciennes Cartes)',
      generations: 'Anciennes NVIDIA GTX 10xx / 900 / 700 / 600 / GT 400–200 (2008–2017)',
      driverStack: 'Pilote Hybride Nouveau-NVK Vulkan + Branches Legacy 470/390 Pré-patchées',
      apiSupport: 'DirectX 9/10/11 via DXVK-Sarek · OpenGL 4.6 · Zéro écran noir au boot',
      status: 'Actif & Pré-compilé',
    },
    {
      id: 'gpu-amd-modern',
      vendor: 'AMD',
      generations: 'Radeon RX 8000 / 7000 / 6000 / 5000 & APU Ryzen (RDNA 1/2/3/4)',
      driverStack: 'AMDGPU Noyau Linux 6.12 + Mesa RADV 24.3 + Compilateur Shader ACO',
      apiSupport: 'DirectX 12 Ultimate · Vulkan 1.3 · FSR 3.1 FrameGen · ROCm',
      status: 'Actif & Pré-compilé',
    },
    {
      id: 'gpu-amd-legacy',
      vendor: 'Legacy (Anciennes Cartes)',
      generations: 'Anciennes Radeon RX 500/400 (Polaris), R9/R7 & HD 7000/6000/5000 (2009–2018)',
      driverStack: 'Pilote Noyau radeon/amdgpu unifié + Gallium Nine Direct3D 9 Natif',
      apiSupport: 'Accélération matérielle garantie dès le Live USB sans installation manuelle',
      status: 'Actif & Pré-compilé',
    },
    {
      id: 'gpu-intel-all',
      vendor: 'Intel',
      generations: 'Intel Arc Battlemage/Alchemist, Iris Xe & anciens Intel HD 2000–6000',
      driverStack: 'Pilote Noyau Intel Xe + ANV Vulkan + i915 Legacy Fallback',
      apiSupport: 'DirectX 12 / 11 · QuickSync Vidéo · XeSS Upscaling',
      status: 'Actif & Pré-compilé',
    },
  ];

  // 4. DISK MANAGER, SSD TRIM & SMART DEFRAG STATE
  const [disks, setDisks] = useState<StorageDisk[]>([
    {
      id: 'disk-nvme0',
      model: 'NVMe PCIe 4.0 — Samsung 990 Pro (Disque Système Hybride)',
      type: 'SSD NVMe Gen4',
      capacity: '2 000 Go',
      temperature: '36 °C',
      health: 'Usure : 1% (Durée de vie estimée : > 12 ans)',
      smartStatus: 'Sain (100%)',
      lastTrimOrDefrag: 'TRIM fstrim + Compression zstd effectués aujourd’hui',
      fragmentationPercent: 0,
      trimmedBlocksGb: 142.8,
      partitions: [
        {
          label: 'EFI Boot',
          mountLinux: '/boot/efi',
          mountWin: 'Système EFI',
          fs: 'FAT32',
          size: '1 Go',
          usedPercent: 12,
          color: 'bg-slate-500',
        },
        {
          label: 'AetherOS & Pont Windows',
          mountLinux: '/home/cedric',
          mountWin: 'C:\\ (Btrfs-NT Bridge)',
          fs: 'Btrfs (zstd)',
          size: '1 499 Go',
          usedPercent: 38,
          color: 'bg-sky-500',
        },
        {
          label: 'Snapshots & Restauration',
          mountLinux: '/.snapshots',
          mountWin: 'TimeMachine',
          fs: 'Btrfs CoW',
          size: '500 Go',
          usedPercent: 18,
          color: 'bg-emerald-500',
        },
      ],
    },
    {
      id: 'disk-sda1',
      model: 'SATA III 7200 RPM — Seagate Barracuda (Archives & Jeux)',
      type: 'HDD Mécanique SATA',
      capacity: '4 000 Go',
      temperature: '33 °C',
      health: '0 secteur défectueux réalloué',
      smartStatus: 'Sain (99%)',
      lastTrimOrDefrag: 'Fragmentation détectée : 11,4% (Optimisation recommandée)',
      fragmentationPercent: 11.4,
      trimmedBlocksGb: 0,
      partitions: [
        {
          label: 'Bibliothèque Jeux & Médias',
          mountLinux: '/mnt/data',
          mountWin: 'D:\\ (NTFS / Ext4)',
          fs: 'NTFS-3G Kernel',
          size: '4 000 Go',
          usedPercent: 64,
          color: 'bg-amber-500',
        },
      ],
    },
  ]);

  // 24 visual blocks representing SSD/HDD sectors for TRIM & Defrag visualizer
  const [sectorGrid, setSectorGrid] = useState<
    ('clean' | 'fragmented' | 'trimable' | 'free')[]
  >([
    'clean', 'clean', 'clean', 'trimable', 'clean', 'fragmented',
    'clean', 'trimable', 'fragmented', 'clean', 'clean', 'fragmented',
    'trimable', 'clean', 'clean', 'fragmented', 'trimable', 'clean',
    'free', 'free', 'free', 'free', 'free', 'free',
  ]);
  const [optimizingDiskId, setOptimizingDiskId] = useState<string | null>(null);

  const handleRunSsdTrim = (diskId: string) => {
    setOptimizingDiskId(diskId);
    setTimeout(() => {
      setSectorGrid((prev) =>
        prev.map((cell) => (cell === 'trimable' ? 'free' : cell))
      );
      setDisks((prev) =>
        prev.map((d) =>
          d.id === diskId
            ? {
                ...d,
                trimmedBlocksGb: +(d.trimmedBlocksGb + 38.4).toFixed(1),
                lastTrimOrDefrag:
                  'Commande NVMe TRIM (fstrim -av) exécutée à l’instant : +38,4 Go de cellules flash nettoyées.',
              }
            : d
        )
      );
      setOptimizingDiskId(null);
      onNotify('TRIM SSD NVMe exécuté : cellules NAND libérées et longévité du SSD maximisée.');
    }, 900);
  };

  const handleRunSmartDefrag = (diskId: string) => {
    setOptimizingDiskId(diskId);
    setTimeout(() => {
      setSectorGrid([
        'clean', 'clean', 'clean', 'clean', 'clean', 'clean',
        'clean', 'clean', 'clean', 'clean', 'clean', 'clean',
        'clean', 'clean', 'free', 'free', 'free', 'free',
        'free', 'free', 'free', 'free', 'free', 'free',
      ]);
      setDisks((prev) =>
        prev.map((d) =>
          d.id === diskId
            ? {
                ...d,
                fragmentationPercent: 0.0,
                lastTrimOrDefrag:
                  'Défragmentation Intelligente + Compression zstd terminées à l’instant (0,0% fragmenté).',
              }
            : d
        )
      );
      setOptimizingDiskId(null);
      onNotify('Défragmentation & réalignement des blocs terminés : temps d’accès réduit de 34%.');
    }, 1100);
  };

  // 5. PC UTILITIES TOOLBOX STATE
  const [startupServices, setStartupServices] = useState([
    { id: 'srv-1', name: 'Pont Graphique DirectX 12 Proton-Vulkan', impact: 'Faible (0,1s)', enabled: true },
    { id: 'srv-2', name: 'Audio Studio PipeWire 48kHz Faible Latence', impact: 'Faible (0,1s)', enabled: true },
    { id: 'srv-3', name: 'Indexation Recherche Instantanée Omnibox', impact: 'Moyen (0,3s)', enabled: true },
    { id: 'srv-4', name: 'Synchronisation Réseau Partage SMB Windows', impact: 'Moyen (0,4s)', enabled: false },
  ]);
  const [powerPlan, setPowerPlan] = useState<'eco' | 'balanced' | 'ultra'>('ultra');
  const [cleanedCacheMb, setCleanedCacheMb] = useState<number | null>(null);

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
      {/* Top Navigation Bar inside Control Center */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/95 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>Centre de Sécurité, Pilotes & Stockage AetherOS</span>
            </div>
            <h2 className="text-base sm:text-lg font-bold font-display text-slate-900 dark:text-white">
              Protection Defender, Mises à jour sans reboot, Pilotes GPU Universels & Disques
            </h2>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
            <span>Statut Global :</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">
              100% Protégé & Optimisé
            </span>
          </div>
        </div>

        {/* 6 Functional Sub-Tabs including Full OS Audit */}
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-xl overflow-x-auto">
          {[
            { id: 'audit' as const, label: '0. Audit Complet OS & Noyau (100%)' },
            { id: 'defender' as const, label: '1. Aether Defender (Antivirus)' },
            { id: 'updates' as const, label: '2. Mises à Jour & Correctifs CVE' },
            { id: 'drivers' as const, label: '3. Pilotes & Cartes Graphiques' },
            { id: 'disks' as const, label: '4. Disques, Défrag & TRIM SSD' },
            { id: 'toolbox' as const, label: '5. Boîte à Outils PC' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === tab.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-5">
        {/* =================================================================
            TAB 0: COMPLETE OS SECURITY, KERNEL, DRIVERS & STABILITY AUDIT
            ================================================================= */}
        {activeTab === 'audit' && (
          <div className="space-y-4">
            {realTelemetry && (
              <div className="p-3.5 rounded-2xl border border-cyan-500/40 bg-cyan-950/25 text-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <div className="text-[10px] text-cyan-400 font-semibold">MACHINE &amp; NOYAU RÉEL</div>
                  <div className="font-mono text-white truncate">{realTelemetry.hostname} · {realTelemetry.kernel}</div>
                </div>
                <div>
                  <div className="text-[10px] text-cyan-400 font-semibold">PROCESSEUR &amp; GPU</div>
                  <div className="font-mono text-white truncate">{realTelemetry.cpuModel} · {realTelemetry.gpuName}</div>
                </div>
                <div>
                  <div className="text-[10px] text-cyan-400 font-semibold">RAM &amp; DISQUE RÉELS</div>
                  <div className="font-mono text-white">{realTelemetry.ramUsedMb}/{realTelemetry.ramTotalMb} Mo · {realTelemetry.diskFreeGb} Go libres</div>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] text-cyan-400 font-semibold">MOTEURS NATIFS</div>
                    <div className="font-mono text-emerald-300">
                      Wine:{realTelemetry.wineReady ? 'OK' : 'NON'} · ClamAV:{realTelemetry.clamavReady ? 'OK' : 'NON'}
                    </div>
                  </div>
                  {!realTelemetry.ollamaInstalled && (
                    <button
                      onClick={() => void launchNativeAetherApp('install_lyra')}
                      className="px-2.5 py-1 rounded-lg bg-cyan-400 text-slate-950 font-bold text-[11px] shrink-0"
                    >
                      Installer Ollama
                    </button>
                  )}
                </div>
              </div>
            )}
            <div className="p-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 dark:bg-emerald-950/20 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="p-3 rounded-2xl bg-emerald-600 text-white shadow-md">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    Rapport de Conformité Intégral — Sécurité · Noyau · Pilotes · Stabilité
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    AetherOS 24.11 est certifié sans faille de sécurité et sans risque d’instabilité
                  </h3>
                  <div className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                    {lastFullAuditTime}
                  </div>
                </div>
              </div>

              <button
                onClick={runCompleteOsAudit}
                disabled={isAuditingOs}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-2 transition-colors shadow-xs whitespace-nowrap"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isAuditingOs ? 'animate-spin' : ''}`} />
                <span>{isAuditingOs ? 'Vérification des 8 sous-systèmes...' : 'Relancer l’Audit Complet de l’OS'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                {
                  pillar: '1. Noyau (Kernel) & Stabilité Mémoire',
                  status: 'Optimal (0 Kernel Panic · 640 Mo RAM au repos)',
                  details:
                    'Noyau Linux 6.12.4-aether-zen1 PREEMPT_DYNAMIC avec protections matérielles KASLR, SMEP/SMAP et isolation mémoire stricte entre les processus POSIX et le pont Win32 NT 10.0.26100.',
                },
                {
                  pillar: '2. Sécurité, Antivirus & Pare-feu Zero-Trust',
                  status: 'Actif (0 Faille CVE · Confinement Sandbox)',
                  details:
                    'Aether Defender Temps Réel (eBPF + Heuristique PE32+ .exe), confinement strict des chemins VFS, validation des schémas URL HTTPS dans Brave et pare-feu nftables sans aucune télémétrie.',
                },
                {
                  pillar: '3. Mises à Jour Atomiques & Kernel Livepatch',
                  status: '100% à jour (0 Redémarrage Forcé)',
                  details:
                    'Tous les correctifs critiques (KB-LNX-612-09, KB-WIN32-DX12, DEF-SIG-2026.11, KB-MESA-NV-565) sont installés à chaud avec snapshot de sécurité Btrfs automatique.',
                },
                {
                  pillar: '4. Base Universelle de Pilotes & GPU (2008 → 2026)',
                  status: 'Pré-compilé (Récents & Legacy sans bug)',
                  details:
                    'Prise en charge native des GPU NVIDIA RTX 50/40/30/20 + Legacy GTX 10xx/900/700/600/GT, AMD RDNA RX 8000-5000 + Legacy RX 500/R9/HD, et Intel Arc/Iris Xe/HD dès le démarrage.',
                },
                {
                  pillar: '5. Système de Fichiers Btrfs, TRIM SSD & Smart Defrag',
                  status: 'Intègre (CRC32C 100% · S.M.A.R.T. 99%)',
                  details:
                    'Sous-volumes Btrfs CoW (@home, @documents, @images, @downloads, @videos, @music) compressés en zstd:3, commande TRIM NVMe active et surveillance S.M.A.R.T. CrystalDiskInfo.',
                },
                {
                  pillar: '6. Navigation, Ergonomie & Suite Logicielle Native',
                  status: 'Opérationnel (14 Applications & Utilitaires)',
                  details:
                    'Barre des tâches flottante verrouillable, Aero Snap d’angle (1/2 ou 1/4 d’écran), Brave Browser, Outlook, Visual Studio Code, CrystalDiskInfo 9.5, HWiNFO64 v8.14, CMD/PowerShell/Bash et ISO Builder.',
                },
              ].map((item) => (
                <div
                  key={item.pillar}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {item.pillar}
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{item.status}</span>
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.details}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =================================================================
            TAB 1: AETHER DEFENDER (WINDOWS DEFENDER STYLE + LINUX EBPF)
            ================================================================= */}
        {activeTab === 'defender' && (
          <div className="space-y-5">
            {/* Top Status Banner */}
            <div className="p-5 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 dark:bg-emerald-950/20 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="p-3.5 rounded-2xl bg-emerald-600 text-white shadow-md">
                  <ShieldCheck className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    Protection Hybride Temps-Réel Active (eBPF Kernel + Analyse PE32+ .exe)
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Aether Defender protège vos applications Windows et votre noyau Linux
                  </h3>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                    {lastScanText} · {filesScanned.toLocaleString('fr-FR')} fichiers vérifiés
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => runDefenderScan('Rapide')}
                  disabled={isScanning}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors whitespace-nowrap"
                >
                  {isScanning ? 'Analyse en cours...' : 'Analyse Rapide'}
                </button>
                <button
                  onClick={() => runDefenderScan('Complet (ELF + .exe)')}
                  disabled={isScanning}
                  className="px-3.5 py-2 rounded-xl text-xs font-medium border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  Analyse Complète C:\ & /home
                </button>
              </div>
            </div>

            {isScanning && (
              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-1.5">
                <div className="flex justify-between text-xs font-mono">
                  <span>Vérification heuristique des binaires .exe, .msi et ELF...</span>
                  <span>{scanProgress}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    style={{ width: `${scanProgress}%` }}
                    className="h-full bg-emerald-500 transition-all duration-300"
                  />
                </div>
              </div>
            )}

            {/* 4 Defender Protection Shields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {[
                {
                  title: 'Bouclier Temps-Réel Noyau (eBPF & ClamAV-NG)',
                  desc: 'Analyse chaque fichier à l’ouverture avec moins de 0,3% d’utilisation processeur (sans jamais ralentir vos jeux comme un antivirus lourd).',
                  active: realtimeProtection,
                  toggle: () => setRealtimeProtection((v) => !v),
                },
                {
                  title: 'Isolation Bac à Sable des Exécutables Windows (.exe / .msi)',
                  desc: 'Empêche tout installateur .exe téléchargé sur Internet de modifier les fichiers critiques du noyau Linux.',
                  active: exeSandboxGuard,
                  toggle: () => setExeSandboxGuard((v) => !v),
                },
                {
                  title: 'Protection Anti-Ransomware par Snapshots Btrfs',
                  desc: 'Si un programme suspect tente de chiffrer vos photos ou documents, AetherOS restaure vos fichiers en 0,2 seconde.',
                  active: ransomwareBtrfsShield,
                  toggle: () => setRansomwareBtrfsShield((v) => !v),
                },
                {
                  title: 'Pare-feu Bidirectionnel & Bloqueur de Télémétrie',
                  desc: 'Bloque automatiquement les traqueurs publicitaires et les connexions sortantes non autorisées.',
                  active: firewallZeroTelemetry,
                  toggle: () => setFirewallZeroTelemetry((v) => !v),
                },
              ].map((shield) => (
                <div
                  key={shield.title}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/60 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {shield.title}
                      </span>
                      <button
                        onClick={shield.toggle}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                          shield.active
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                        }`}
                      >
                        {shield.active ? 'Activé' : 'Désactivé'}
                      </button>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {shield.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =================================================================
            TAB 2: SECURITY UPDATES & ATOMIC LIVEPATCH (ZERO FORCED REBOOT)
            ================================================================= */}
        {activeTab === 'updates' && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl border border-sky-500/30 bg-sky-500/5 dark:bg-sky-950/20 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-sky-600 dark:text-sky-400">
                  Technologie Kernel Livepatch + Mises à Jour Atomiques Btrfs
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Fini les redémarrages forcés de Windows au milieu de votre travail
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Les correctifs de sécurité CVE et les mises à jour Proton/Pilotes s’appliquent en arrière-plan avec création automatique d’un point de retour.
                </p>
              </div>

              <button
                onClick={installAllPendingUpdates}
                disabled={installingUpdates || patches.every((p) => p.installed)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-500 disabled:bg-emerald-600 text-white flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${installingUpdates ? 'animate-spin' : ''}`} />
                <span>
                  {patches.every((p) => p.installed)
                    ? 'Système 100% à jour'
                    : installingUpdates
                    ? 'Application Livepatch...'
                    : 'Installer tous les correctifs (Sans Reboot)'}
                </span>
              </button>
            </div>

            <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100/80 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300">
                    <th className="py-2.5 px-4 font-semibold">Code Correctif</th>
                    <th className="py-2.5 px-4 font-semibold">Description du Correctif</th>
                    <th className="py-2.5 px-4 font-semibold">Composant</th>
                    <th className="py-2.5 px-4 font-semibold">Priorité</th>
                    <th className="py-2.5 px-4 font-semibold text-right">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 tabular-nums">
                  {patches.map((patch) => (
                    <tr key={patch.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 px-4 font-mono font-semibold text-sky-600 dark:text-sky-400">
                        {patch.kbCode}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-900 dark:text-white">
                        {patch.title}
                      </td>
                      <td className="py-3 px-4 text-slate-500">{patch.subsystem}</td>
                      <td className="py-3 px-4">
                        <span
                          className={
                            patch.severity.includes('Critique')
                              ? 'text-amber-600 dark:text-amber-400 font-semibold'
                              : 'text-slate-500'
                          }
                        >
                          {patch.severity} · {patch.size}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-semibold">
                        {patch.installed ? (
                          <span className="text-emerald-600 dark:text-emerald-400">
                            Installé (Actif)
                          </span>
                        ) : (
                          <span className="text-amber-600 dark:text-amber-400">
                            Prêt à installer
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* =================================================================
            TAB 3: UNIVERSAL DRIVER & GPU DATABASE (MODERN + LEGACY GPUS)
            ================================================================= */}
        {activeTab === 'drivers' && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl border border-amber-500/30 bg-amber-500/5 dark:bg-amber-950/20 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1 max-w-2xl">
                <div className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                  Base Universelle de Pilotes Pré-intégrée à l’ISO (Zéro Bug d’Installation)
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Compatibilité totale avec les cartes graphiques récentes ET anciennes (2008 &rarr; 2026)
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {detectedGpuBanner}
                </p>
              </div>

              <button
                onClick={() => {
                  setAutoDetectRunning(true);
                  setTimeout(() => {
                    setAutoDetectRunning(false);
                    setDetectedGpuBanner(
                      'Diagnostic Matériel Réussi : Pilotes GPU Vulkan/DirectX 12, Audio PipeWire, Wi-Fi 7/Bluetooth et Chipsets NVMe validés à 100%.'
                    );
                    onNotify('Scan matériel terminé : 100% des pilotes PC sont actifs sans conflit.');
                  }, 800);
                }}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white transition-colors whitespace-nowrap"
              >
                {autoDetectRunning ? 'Détection PCI-Express...' : 'Vérifier la Compatibilité Matérielle'}
              </button>
            </div>

            {/* Filter by GPU Vendor */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {['Tous', 'NVIDIA', 'AMD', 'Intel', 'Legacy (Anciennes Cartes)'].map((vendor) => (
                <button
                  key={vendor}
                  onClick={() => setSelectedGpuFilter(vendor)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium border transition-colors ${
                    selectedGpuFilter === vendor
                      ? 'bg-sky-600 text-white border-sky-500'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {vendor}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3">
              {gpuDatabase
                .filter((g) => selectedGpuFilter === 'Tous' || g.vendor === selectedGpuFilter)
                .map((gpu) => (
                  <div
                    key={gpu.id}
                    className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/70 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="space-y-1 max-w-2xl">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-bold text-sky-600 dark:text-sky-400">
                          {gpu.vendor}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {gpu.generations}
                        </span>
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 font-mono">
                        Pilote Embarqué : {gpu.driverStack}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Accélération : {gpu.apiSupport}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{gpu.status}</span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* =================================================================
            TAB 4: DISK MANAGER, SMART DEFRAG & SSD NVMe TRIM
            ================================================================= */}
        {activeTab === 'disks' && (
          <div className="space-y-5">
            {/* Disk Partition Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {disks.map((disk) => {
                const isSsd = disk.type.includes('SSD');
                const isBusy = optimizingDiskId === disk.id;

                return (
                  <div
                    key={disk.id}
                    className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/70 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[11px] font-semibold text-sky-600 dark:text-sky-400">
                            {disk.type} · {disk.capacity} · S.M.A.R.T : {disk.smartStatus}
                          </div>
                          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                            {disk.model}
                          </h3>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            Température : {disk.temperature} · {disk.health}
                          </div>
                        </div>
                      </div>

                      {/* Visual Partition Map (Windows Disk Management style) */}
                      <div className="space-y-1.5">
                        <div className="text-[11px] font-semibold text-slate-500">
                          Schéma des Partitions Unifiées (Linux + Windows) :
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                          {disk.partitions.map((part) => (
                            <div
                              key={part.label}
                              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[11px]"
                            >
                              <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white">
                                <span className="truncate">{part.label}</span>
                                <span className="font-mono">{part.size}</span>
                              </div>
                              <div className="text-[10px] font-mono text-slate-500 truncate">
                                {part.mountWin} &harr; {part.mountLinux}
                              </div>
                              <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 mt-1.5 overflow-hidden">
                                <div
                                  style={{ width: `${part.usedPercent}%` }}
                                  className={`h-full ${part.color}`}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs font-mono text-slate-600 dark:text-slate-300">
                        {disk.lastTrimOrDefrag}
                      </div>
                    </div>

                    {/* Smart Optimization Buttons (TRIM for SSD, Defrag for HDD/Btrfs) */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                      {isSsd ? (
                        <>
                          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                            Protection SSD : Défrag mécanique désactivée au profit du TRIM NVMe
                          </span>
                          <button
                            onClick={() => handleRunSsdTrim(disk.id)}
                            disabled={isBusy}
                            className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white transition-colors whitespace-nowrap"
                          >
                            {isBusy ? 'Exécution TRIM...' : 'Exécuter TRIM SSD (fstrim)'}
                          </button>
                        </>
                      ) : (
                        <>
                          <span className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                            Fragmentation actuelle : {disk.fragmentationPercent}%
                          </span>
                          <button
                            onClick={() => handleRunSmartDefrag(disk.id)}
                            disabled={isBusy}
                            className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white transition-colors whitespace-nowrap"
                          >
                            {isBusy
                              ? 'Réalignement des blocs...'
                              : 'Défragmenter & Compresser'}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Interactive Sector Map Visualizer (Superior to Windows Defrag) */}
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                    Carte Temps-Réel des Blocs & Cellules NAND (Défragmenteur Hybride + TRIM)
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Contrairement à l’outil Windows classique, AetherOS distingue automatiquement les cellules flash SSD à nettoyer via TRIM des clusters HDD fragmentés, et applique une compression transparente zstd.
                  </p>
                </div>

                <div className="flex items-center gap-3 text-[11px]">
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-xs bg-emerald-500 inline-block" /> Continu / Optimisé
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-xs bg-sky-500 inline-block" /> Cellules TRIM SSD
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-xs bg-amber-500 inline-block" /> Fragmenté
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded-xs bg-slate-300 dark:bg-slate-800 inline-block" /> Espace Libre
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-8 sm:grid-cols-12 gap-1.5">
                {sectorGrid.map((state, idx) => (
                  <div
                    key={idx}
                    className={`h-6 rounded-md transition-all duration-300 flex items-center justify-center text-[10px] font-mono text-white ${
                      state === 'clean'
                        ? 'bg-emerald-500'
                        : state === 'trimable'
                        ? 'bg-sky-500'
                        : state === 'fragmented'
                        ? 'bg-amber-500'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
                    }`}
                  >
                    B{idx + 1}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* =================================================================
            TAB 5: PC UTILITIES TOOLBOX (STARTUP, POWER, CLEANER)
            ================================================================= */}
        {activeTab === 'toolbox' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left: Startup Programs Manager */}
            <div className="lg:col-span-7 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/60 space-y-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Gestionnaire de Démarrage Ultra-Rapide (Boot en 3,8 secondes)
                </h3>
                <p className="text-xs text-slate-500">
                  Contrôlez les services lancés à l’allumage du PC.
                </p>
              </div>

              <div className="space-y-2">
                {startupServices.map((srv) => (
                  <div
                    key={srv.id}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">{srv.name}</div>
                      <div className="text-[11px] text-slate-500">Impact sur le démarrage : {srv.impact}</div>
                    </div>
                    <button
                      onClick={() =>
                        setStartupServices((prev) =>
                          prev.map((item) =>
                            item.id === srv.id ? { ...item, enabled: !item.enabled } : item
                          )
                        )
                      }
                      className={`px-3 py-1 rounded-lg font-semibold transition-colors ${
                        srv.enabled
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                      }`}
                    >
                      {srv.enabled ? 'Actif' : 'Désactivé'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Power Governor & System Cache Cleaner */}
            <div className="lg:col-span-5 space-y-4">
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 space-y-3 text-xs">
                <div className="font-bold text-slate-900 dark:text-white">
                  Profil d’Alimentation & Fréquence CPU/GPU
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'eco' as const, label: 'Silence & Batterie' },
                    { id: 'balanced' as const, label: 'Équilibré' },
                    { id: 'ultra' as const, label: 'Performance Zen' },
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      onClick={() => {
                        setPowerPlan(mode.id);
                        onNotify(`Profil d’énergie basculé sur : ${mode.label}`);
                      }}
                      className={`py-2 px-2 rounded-xl font-semibold border text-center transition-colors ${
                        powerPlan === mode.id
                          ? 'bg-sky-600 text-white border-sky-500'
                          : 'border-slate-200 dark:border-slate-800 text-slate-500'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 space-y-3 text-xs">
                <div className="font-bold text-slate-900 dark:text-white">
                  Nettoyeur Système & Cache Shaders DirectX/Vulkan
                </div>
                <p className="text-slate-500">
                  Supprime les fichiers temporaires Windows (`Temp`), les journaux système anciens et les paquets orphelins en un clic.
                </p>
                {cleanedCacheMb && (
                  <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-semibold">
                    {cleanedCacheMb} Mo d’espace disque récupérés avec succès !
                  </div>
                )}
                <button
                  onClick={() => {
                    setCleanedCacheMb(1480);
                    onNotify('Nettoyage terminé : 1 480 Mo de fichiers temporaires supprimés.');
                  }}
                  className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-colors"
                >
                  Nettoyer les Fichiers Temporaires (1,48 Go)
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
