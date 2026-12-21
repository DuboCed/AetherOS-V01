import React, { useEffect, useState } from 'react';
import {
  Palette,
  Monitor,
  Wifi,
  WifiOff,
  Bluetooth,
  BluetoothOff,
  Volume2,
  VolumeX,
  Zap,
  Gamepad2,
  LayoutGrid,
  HardDrive,
  Shield,
  Info,
  Search,
  Check,
  Sun,
  Moon,
  Lock,
  Unlock,
  RefreshCw,
  Copy,
  RotateCcw,
  Keyboard,
  Mouse,
  Cpu,
  User,
  Sliders,
  Bell,
  Headphones,
  Download,
  AlertTriangle,
  Sparkles,
  ShieldCheck,
  Trash2,
  History,
  KeyRound,
  Camera,
  Server,
} from 'lucide-react';
import {
  AutoUpdateState,
  BtrfsSnapshot,
  DistroConfig,
  OllamaConfig,
  OSThemeState,
  ThemePresetId,
  UserProfileId,
} from '../../types/os';
import { THEME_PRESETS, WALLPAPERS } from '../../data/initialOSData';
import { loadPersistedState, savePersistedState } from '../../utils/osStorage';
import { hashPinSha256 } from '../../utils/ollamaClient';
import { CdTechLogo } from '../CdTechLogo';

export interface DesktopStudioAppProps {
  themeState: OSThemeState;
  onUpdateTheme: (partial: Partial<OSThemeState>) => void;
  onTileAllWindows: () => void;
  // Live OS System State bindings
  distroConfig: DistroConfig;
  onChangeDistroConfig: (cfg: DistroConfig) => void;
  activeWorkspace: number;
  onChangeWorkspace: (ws: number) => void;
  wifiEnabled: boolean;
  onToggleWifi: (next: boolean) => void;
  activeWifiSsid: string;
  onSelectWifiSsid: (ssid: string) => void;
  bluetoothEnabled: boolean;
  onToggleBluetooth: (next: boolean) => void;
  connectedBtDevices: string[];
  onToggleBtDevice: (name: string) => void;
  volume: number;
  onChangeVolume: (val: number) => void;
  isMuted: boolean;
  onToggleMute: (next: boolean) => void;
  audioOutput: string;
  onChangeAudioOutput: (out: string) => void;
  onTestSound: (vol: number) => void;
  brightness: number;
  onChangeBrightness: (val: number) => void;
  nightLight: boolean;
  onToggleNightLight: (next: boolean) => void;
  onTriggerUefiReboot: () => void;
  notificationsEnabled: boolean;
  onToggleNotifications: (next: boolean) => void;
  onFactoryReset: () => void;
  autoUpdateState: AutoUpdateState;
  onUpdateAutoUpdate: (partial: Partial<AutoUpdateState>) => void;
  onRunNobaraUpdate: () => void;
  onRunLyraUpdate: () => void;
  isUpdatingNobara: boolean;
  isUpdatingLyra: boolean;
  btrfsSnapshots: BtrfsSnapshot[];
  onCreateBtrfsSnapshot: (label?: string, reason?: 'manual' | 'nobara-auto' | 'lyra') => void;
  onRestoreBtrfsSnapshot: (id: string) => void;
  onDeleteBtrfsSnapshot: (id: string) => void;
  activeUser: UserProfileId;
  onSwitchUser: (user: UserProfileId) => void;
  sessionPinHash: string | null;
  onSetSessionPinHash: (hash: string | null) => void;
  onLockSession: () => void;
  ollamaConfig: OllamaConfig;
  ollamaConnected: boolean;
  onOpenLyra: () => void;
  liveRamMb?: number;
  onNotify: (msg: string) => void;
}

type SettingsSectionId =
  | 'appearance'
  | 'display'
  | 'network'
  | 'bluetooth'
  | 'audio'
  | 'power'
  | 'gaming'
  | 'windows'
  | 'storage'
  | 'security'
  | 'about';

interface NavCategory {
  group: string;
  items: {
    id: SettingsSectionId;
    label: string;
    keywords: string;
    icon: React.ReactNode;
  }[];
}

export const DesktopStudioApp: React.FC<DesktopStudioAppProps> = ({
  themeState,
  onUpdateTheme,
  onTileAllWindows,
  distroConfig,
  onChangeDistroConfig,
  activeWorkspace,
  onChangeWorkspace,
  wifiEnabled,
  onToggleWifi,
  activeWifiSsid,
  onSelectWifiSsid,
  bluetoothEnabled,
  onToggleBluetooth,
  connectedBtDevices,
  onToggleBtDevice,
  volume,
  onChangeVolume,
  isMuted,
  onToggleMute,
  audioOutput,
  onChangeAudioOutput,
  onTestSound,
  brightness,
  onChangeBrightness,
  nightLight,
  onToggleNightLight,
  onTriggerUefiReboot,
  notificationsEnabled,
  onToggleNotifications,
  onFactoryReset,
  autoUpdateState,
  onUpdateAutoUpdate,
  onRunNobaraUpdate,
  onRunLyraUpdate,
  isUpdatingNobara,
  isUpdatingLyra,
  btrfsSnapshots,
  onCreateBtrfsSnapshot,
  onRestoreBtrfsSnapshot,
  onDeleteBtrfsSnapshot,
  activeUser,
  onSwitchUser,
  sessionPinHash,
  onSetSessionPinHash,
  onLockSession,
  ollamaConfig,
  ollamaConnected,
  onOpenLyra,
  liveRamMb = 640,
  onNotify,
}) => {
  const [activeSection, setActiveSection] = useState<SettingsSectionId>('appearance');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [confirmFactoryReset, setConfirmFactoryReset] = useState<boolean>(false);
  const [newSnapshotLabel, setNewSnapshotLabel] = useState<string>('');
  const [pinDraft, setPinDraft] = useState<string>('');
  const [pinConfirmDraft, setPinConfirmDraft] = useState<string>('');
  const [pinFeedback, setPinFeedback] = useState<string | null>(null);

  const osShortName = distroConfig.distroName.split(' ')[0] || 'AetherOS';

  const handleSaveSessionPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinFeedback(null);
    const clean = pinDraft.replace(/[^0-9]/g, '');
    if (clean.length < 4 || clean.length > 8) {
      setPinFeedback('Le code PIN doit contenir entre 4 et 8 chiffres.');
      return;
    }
    if (clean !== pinConfirmDraft.replace(/[^0-9]/g, '')) {
      setPinFeedback('Les deux codes PIN ne correspondent pas.');
      return;
    }
    const hashed = await hashPinSha256(clean);
    onSetSessionPinHash(hashed);
    setPinDraft('');
    setPinConfirmDraft('');
    setPinFeedback('Code PIN SHA-256 enregistré !');
    onNotify('Code PIN de session chiffré en SHA-256 et activé.');
  };

  // Local AetherOS System Settings states (persisted natively in localStorage)
  const [resolution, setResolution] = useState<string>(() =>
    loadPersistedState('settings_resolution', '2560 × 1440 (16:9 QHD)')
  );
  const [refreshRate, setRefreshRate] = useState<string>(() =>
    loadPersistedState('settings_refreshRate', '165 Hz')
  );
  const [displayScale, setDisplayScale] = useState<number>(() =>
    loadPersistedState('settings_displayScale', 100)
  );
  const [vrrEnabled, setVrrEnabled] = useState<boolean>(() =>
    loadPersistedState('settings_vrrEnabled', true)
  );
  const [hdrEnabled, setHdrEnabled] = useState<boolean>(() =>
    loadPersistedState('settings_hdrEnabled', true)
  );

  const [vpnEnabled, setVpnEnabled] = useState<boolean>(() =>
    loadPersistedState('settings_vpnEnabled', false)
  );
  const [dnsProvider, setDnsProvider] = useState<string>(() =>
    loadPersistedState('settings_dnsProvider', 'Cloudflare 1.1.1.1 (DoH)')
  );
  const [firewallEnabled, setFirewallEnabled] = useState<boolean>(() =>
    loadPersistedState('settings_firewallEnabled', true)
  );

  const [mouseDpiPolling, setMouseDpiPolling] = useState<string>(() =>
    loadPersistedState('settings_mouseDpiPolling', '1000 Hz (Gaming)')
  );
  const [keyboardLayout, setKeyboardLayout] = useState<string>(() =>
    loadPersistedState('settings_keyboardLayout', 'Français (AZERTY)')
  );

  const [pipewireRate, setPipewireRate] = useState<string>(() =>
    loadPersistedState('settings_pipewireRate', '48 kHz · 24-bit (Faible latence)')
  );
  const [micVolume, setMicVolume] = useState<number>(() =>
    loadPersistedState('settings_micVolume', 82)
  );
  const [noiseCancel, setNoiseCancel] = useState<boolean>(() =>
    loadPersistedState('settings_noiseCancel', true)
  );

  const [powerProfile, setPowerProfile] = useState<'power-saver' | 'balanced' | 'performance'>(() =>
    loadPersistedState('settings_powerProfile', 'performance')
  );
  const [cpuGovernor, setCpuGovernor] = useState<string>(() =>
    loadPersistedState('settings_cpuGovernor', 'schedutil-aether')
  );
  const [gamemodeAuto, setGamemodeAuto] = useState<boolean>(() =>
    loadPersistedState('settings_gamemodeAuto', true)
  );
  const [screenDimMinutes, setScreenDimMinutes] = useState<string>(() =>
    loadPersistedState('settings_screenDimMinutes', '15 minutes')
  );

  const [protonVersion, setProtonVersion] = useState<string>(() =>
    loadPersistedState('settings_protonVersion', 'GE-Proton9-20 (AetherOS Optimized)')
  );
  const [dxvkAsync, setDxvkAsync] = useState<boolean>(() =>
    loadPersistedState('settings_dxvkAsync', true)
  );
  const [mangohudEnabled, setMangohudEnabled] = useState<boolean>(() =>
    loadPersistedState('settings_mangohudEnabled', false)
  );
  const [gamescopeEnabled, setGamescopeEnabled] = useState<boolean>(() =>
    loadPersistedState('settings_gamescopeEnabled', true)
  );
  const [gpuDriverBranch, setGpuDriverBranch] = useState<string>(() =>
    loadPersistedState('settings_gpuDriverBranch', 'NVIDIA 565.77 Open + Mesa Vulkan 24.3')
  );

  const [btrfsCompression, setBtrfsCompression] = useState<string>(() =>
    loadPersistedState('settings_btrfsCompression', 'zstd:3 (Recommandé)')
  );
  const [autoTrim, setAutoTrim] = useState<boolean>(() =>
    loadPersistedState('settings_autoTrim', true)
  );

  const [autoLogin, setAutoLogin] = useState<boolean>(() =>
    loadPersistedState('settings_autoLogin', true)
  );
  const [zeroTelemetry, setZeroTelemetry] = useState<boolean>(() =>
    loadPersistedState('settings_zeroTelemetry', true)
  );
  const [flatpakSandbox, setFlatpakSandbox] = useState<boolean>(() =>
    loadPersistedState('settings_flatpakSandbox', true)
  );

  useEffect(() => {
    savePersistedState('settings_resolution', resolution);
    savePersistedState('settings_refreshRate', refreshRate);
    savePersistedState('settings_displayScale', displayScale);
    savePersistedState('settings_vrrEnabled', vrrEnabled);
    savePersistedState('settings_hdrEnabled', hdrEnabled);
    savePersistedState('settings_vpnEnabled', vpnEnabled);
    savePersistedState('settings_dnsProvider', dnsProvider);
    savePersistedState('settings_firewallEnabled', firewallEnabled);
    savePersistedState('settings_mouseDpiPolling', mouseDpiPolling);
    savePersistedState('settings_keyboardLayout', keyboardLayout);
    savePersistedState('settings_pipewireRate', pipewireRate);
    savePersistedState('settings_micVolume', micVolume);
    savePersistedState('settings_noiseCancel', noiseCancel);
    savePersistedState('settings_powerProfile', powerProfile);
    savePersistedState('settings_cpuGovernor', cpuGovernor);
    savePersistedState('settings_gamemodeAuto', gamemodeAuto);
    savePersistedState('settings_screenDimMinutes', screenDimMinutes);
    savePersistedState('settings_protonVersion', protonVersion);
    savePersistedState('settings_dxvkAsync', dxvkAsync);
    savePersistedState('settings_mangohudEnabled', mangohudEnabled);
    savePersistedState('settings_gamescopeEnabled', gamescopeEnabled);
    savePersistedState('settings_gpuDriverBranch', gpuDriverBranch);
    savePersistedState('settings_btrfsCompression', btrfsCompression);
    savePersistedState('settings_autoTrim', autoTrim);
    savePersistedState('settings_autoLogin', autoLogin);
    savePersistedState('settings_zeroTelemetry', zeroTelemetry);
    savePersistedState('settings_flatpakSandbox', flatpakSandbox);
  }, [
    resolution,
    refreshRate,
    displayScale,
    vrrEnabled,
    hdrEnabled,
    vpnEnabled,
    dnsProvider,
    firewallEnabled,
    mouseDpiPolling,
    keyboardLayout,
    pipewireRate,
    micVolume,
    noiseCancel,
    powerProfile,
    cpuGovernor,
    gamemodeAuto,
    screenDimMinutes,
    protonVersion,
    dxvkAsync,
    mangohudEnabled,
    gamescopeEnabled,
    gpuDriverBranch,
    btrfsCompression,
    autoTrim,
    autoLogin,
    zeroTelemetry,
    flatpakSandbox,
  ]);

  const navGroups: NavCategory[] = [
    {
      group: 'Personnalisation & Bureau',
      items: [
        {
          id: 'appearance',
          label: 'Apparence & Thèmes',
          keywords: 'theme couleur fond ecran cyberpunk sombre clair barre taches',
          icon: <Palette className="w-4 h-4 text-cyan-400" />,
        },
        {
          id: 'windows',
          label: 'Fenêtres & Bureaux',
          keywords: 'snap tiling hyprland raccourcis clavier bureaux virtuels',
          icon: <LayoutGrid className="w-4 h-4 text-indigo-400" />,
        },
      ],
    },
    {
      group: 'Matériel & Connexions',
      items: [
        {
          id: 'display',
          label: 'Affichage & Écran',
          keywords: 'resolution hz frequence vrr hdr luminosite mode nocturne echelle wayland',
          icon: <Monitor className="w-4 h-4 text-sky-400" />,
        },
        {
          id: 'network',
          label: 'Réseau & Wi-Fi',
          keywords: 'wifi ethernet internet vpn wireguard dns pare-feu firewalld',
          icon: <Wifi className="w-4 h-4 text-emerald-400" />,
        },
        {
          id: 'bluetooth',
          label: 'Bluetooth & Périphériques',
          keywords: 'bluetooth casque souris clavier azerty manette xbox ps5 bluez',
          icon: <Bluetooth className="w-4 h-4 text-blue-400" />,
        },
        {
          id: 'audio',
          label: 'Son & PipeWire',
          keywords: 'audio son volume muet micro casque haut-parleur pipewire',
          icon: <Volume2 className="w-4 h-4 text-fuchsia-400" />,
        },
        {
          id: 'power',
          label: 'Énergie & CPU',
          keywords: 'batterie energie performance cpu gouverneur veille gamemode',
          icon: <Zap className="w-4 h-4 text-amber-400" />,
        },
      ],
    },
    {
      group: `Noyau ${osShortName} & Windows`,
      items: [
        {
          id: 'gaming',
          label: 'Gaming, Proton & .exe',
          keywords: 'proton directx dx12 vulkan nvidia amd gpu mangohud gamescope xbox',
          icon: <Gamepad2 className="w-4 h-4 text-emerald-400" />,
        },
        {
          id: 'storage',
          label: 'Stockage & Mises à jour',
          keywords: 'disque ssd nvme btrfs trim snapshot aether-sync mise a jour dnf flatpak',
          icon: <HardDrive className="w-4 h-4 text-cyan-300" />,
        },
        {
          id: 'security',
          label: 'Utilisateurs & Sécurité',
          keywords: 'compte utilisateur mot de passe sudo telemetrie secureboot pare-feu',
          icon: <Shield className="w-4 h-4 text-rose-400" />,
        },
        {
          id: 'about',
          label: 'À propos de ce système',
          keywords: 'infos systeme aetheros version noyau kernel plasma wayland materiel uefi',
          icon: <Info className="w-4 h-4 text-slate-300" />,
        },
      ],
    },
  ];

  const q = searchQuery.trim().toLowerCase();
  const filteredNavGroups = navGroups
    .map((g) => ({
      ...g,
      items: g.items.filter(
        (item) =>
          !q ||
          item.label.toLowerCase().includes(q) ||
          item.keywords.toLowerCase().includes(q)
      ),
    }))
    .filter((g) => g.items.length > 0);

  const applyCompletePreset = (presetId: ThemePresetId) => {
    const found = THEME_PRESETS.find((t) => t.id === presetId);
    if (!found) return;
    onUpdateTheme({
      themePresetId: found.id,
      darkMode: found.darkMode,
      accentColor: found.accentColor,
      wallpaperId: found.wallpaperId,
      taskbarAlignment: found.taskbarAlignment,
      layoutMode: found.layoutMode,
      windowRadius: found.windowRadius,
      glassOpacity: found.glassOpacity,
    });
    if (found.layoutMode === 'tiling') {
      onTileAllWindows();
    }
    onNotify(`Thème appliqué : ${found.name}`);
  };

  const accentSwatches: {
    id: OSThemeState['accentColor'];
    label: string;
    bgClass: string;
  }[] = [
    { id: 'cyan', label: 'Cyan Électrique Cyberpunk', bgClass: 'bg-cyan-400' },
    { id: 'sky', label: 'Bleu Saphir Fluent', bgClass: 'bg-sky-500' },
    { id: 'emerald', label: 'Émeraude Boréale', bgClass: 'bg-emerald-500' },
    { id: 'amber', label: 'Jaune Acide / Solaris', bgClass: 'bg-[#fcee0a]' },
    { id: 'violet', label: 'Améthyste Studio', bgClass: 'bg-violet-500' },
    { id: 'rose', label: 'Crimson Néon', bgClass: 'bg-[#ff2a6d]' },
    { id: 'slate', label: 'Titane Graphite', bgClass: 'bg-slate-500' },
  ];

  const wifiNetworks = [
    { ssid: 'Fibre-Aether-5GHz', speed: '1,8 Gbps · Wi-Fi 6E', security: 'WPA3' },
    { ssid: 'Livebox-Pro-WiFi7', speed: '2,4 Gbps · Wi-Fi 7', security: 'WPA3' },
    { ssid: 'Freebox-Ultra-6GHz', speed: '2,1 Gbps · Wi-Fi 6E', security: 'WPA3' },
    { ssid: 'Partage-iPhone-5G', speed: '420 Mbps · Hotspot', security: 'WPA2/3' },
  ];

  const btDevices = [
    { name: 'Casque Sony WH-1000XM5 (LDAC)', type: 'Audio Hi-Res', battery: '92%' },
    { name: 'Souris Logitech MX Master 3S', type: 'Pointeur 1000Hz', battery: '85%' },
    { name: 'Manette Xbox Wireless Controller', type: 'Contrôleur XInput', battery: '78%' },
    { name: 'AirPods Pro 2 (AAC Spatial)', type: 'Audio Spatial', battery: '100%' },
  ];

  const ToggleRow: React.FC<{
    title: string;
    desc: string;
    checked: boolean;
    onToggle: () => void;
  }> = ({ title, desc, checked, onToggle }) => (
    <div className="flex items-center justify-between gap-4 p-3 rounded-md border border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45">
      <div className="min-w-0">
        <div className="text-xs font-bold text-slate-900 dark:text-white">{title}</div>
        <div className="text-[11px] text-slate-500 dark:text-slate-300/80">{desc}</div>
      </div>
      <button
        type="button"
        onClick={onToggle}
        role="switch"
        aria-checked={checked}
        className={`relative w-10 h-5.5 rounded-full transition-colors shrink-0 ${
          checked ? 'bg-cyan-400' : 'bg-slate-400/50 dark:bg-slate-700'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-4.5 h-4.5 rounded-full bg-white shadow-sm transition-transform ${
            checked ? 'translate-x-4.5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );

  const copySystemInfo = () => {
    const summary = `OS: ${distroConfig.distroName}\nNoyau: ${distroConfig.kernelFlavor}\nBureau: ${osShortName} Wayland Cyberpunk\nSous-système Windows: ${distroConfig.winSubsystem}\nAffichage: ${resolution} @ ${refreshRate}\nAudio: PipeWire (${pipewireRate})`;
    navigator.clipboard?.writeText(summary).catch(() => {});
    onNotify('Informations système copiées dans le presse-papiers.');
  };

  return (
    <div className="flex h-full text-slate-900 dark:text-slate-100 overflow-hidden">
      {/* =====================================================================
          LEFT AETHEROS SYSTEM SETTINGS SIDEBAR
          ===================================================================== */}
      <aside className="w-60 shrink-0 border-r border-slate-200/60 dark:border-cyan-400/20 bg-white/35 dark:bg-[#050c1d]/45 flex flex-col">
        {/* Sidebar Header + Live Search */}
        <div className="p-3 border-b border-slate-200/60 dark:border-cyan-400/20 space-y-2.5">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
            <div>
              <div className="text-xs font-bold font-display tracking-wide text-slate-900 dark:text-white leading-none">
                Paramètres {osShortName}
              </div>
              <div className="text-[10px] font-mono text-slate-500 dark:text-cyan-300/75 mt-0.5 truncate max-w-[170px]">
                {distroConfig.distroName}
              </div>
            </div>
          </div>

          <div className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un paramètre..."
              className="w-full pl-8 pr-2.5 py-1.5 text-xs rounded-sm bg-white/60 dark:bg-[#081226]/65 border border-slate-300/60 dark:border-cyan-400/25 focus:border-cyan-400 focus:outline-none text-slate-900 dark:text-cyan-50 placeholder:text-slate-400"
            />
          </div>
        </div>

        {/* Categorized Navigation List */}
        <nav className="flex-1 overflow-y-auto p-2 space-y-4">
          {filteredNavGroups.length === 0 ? (
            <div className="px-2 py-4 text-center text-[11px] text-slate-400">
              Aucun paramètre trouvé pour « {searchQuery} ».
            </div>
          ) : (
            filteredNavGroups.map((group) => (
              <div key={group.group} className="space-y-1">
                <div className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-cyan-300/65">
                  {group.group}
                </div>
                {group.items.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveSection(item.id)}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-sm text-xs font-medium text-left transition-all ${
                        isActive
                          ? 'bg-cyan-500/20 dark:bg-cyan-400/20 text-slate-950 dark:text-cyan-100 font-bold border-l-2 border-cyan-400'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-white/40 dark:hover:bg-cyan-400/10'
                      }`}
                    >
                      {item.icon}
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </nav>

        {/* Bottom User Chip */}
        <div className="p-2.5 border-t border-slate-200/60 dark:border-cyan-400/20 flex items-center gap-2.5 text-[11px]">
          <div className="w-7 h-7 rounded-sm bg-gradient-to-br from-cyan-400 via-indigo-500 to-fuchsia-500 text-white font-bold font-display flex items-center justify-center shrink-0">
            CD
          </div>
          <div className="min-w-0">
            <div className="font-bold text-slate-900 dark:text-white truncate">cedric (Admin)</div>
            <div className="text-[10px] font-mono text-emerald-500 dark:text-emerald-400 truncate">
              {osShortName} · Wayland
            </div>
          </div>
        </div>
      </aside>

      {/* =====================================================================
          RIGHT SETTINGS CONTENT PANE
          ===================================================================== */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {/* -----------------------------------------------------------------
            1. APPARENCE & THÈMES
           ----------------------------------------------------------------- */}
        {activeSection === 'appearance' && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/60 dark:border-cyan-400/20 pb-3">
              <div>
                <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
                  Apparence, Thèmes & Barre des Tâches
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-300/80">
                  Personnalisez le style global, les couleurs d’accentuation, les fonds d’écran et la barre flottante.
                </p>
              </div>
              <button
                onClick={() => onUpdateTheme({ darkMode: !themeState.darkMode })}
                className="px-3 py-1.5 rounded-sm bg-white/50 dark:bg-[#081226]/65 border border-slate-300/60 dark:border-cyan-400/30 text-xs font-semibold flex items-center gap-1.5 hover:border-cyan-400 transition-colors"
              >
                {themeState.darkMode ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-amber-400" />
                    <span>Passer en Mode Clair</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-indigo-500" />
                    <span>Passer en Mode Sombre</span>
                  </>
                )}
              </button>
            </div>

            {/* Theme Presets */}
            <section className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-cyan-300">
                Thèmes Complets AetherOS / Plasma
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {THEME_PRESETS.map((preset) => {
                  const isSelected = themeState.themePresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      onClick={() => applyCompletePreset(preset.id)}
                      className={`p-3 rounded-md border text-left transition-all flex flex-col justify-between gap-2.5 ${
                        isSelected
                          ? 'border-cyan-400 ring-1 ring-cyan-400/40 bg-cyan-500/12'
                          : 'border-slate-200/60 dark:border-cyan-400/20 hover:border-cyan-400/50 bg-white/40 dark:bg-[#081226]/45'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            {preset.previewColors.map((hex, i) => (
                              <span
                                key={i}
                                style={{ backgroundColor: hex }}
                                className="w-4 h-4 rounded-xs border border-white/25"
                              />
                            ))}
                          </div>
                          {isSelected && (
                            <span className="text-[10px] font-bold text-cyan-600 dark:text-cyan-300 flex items-center gap-0.5">
                              <Check className="w-3 h-3" /> Actif
                            </span>
                          )}
                        </div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                          {preset.name}
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-300/80 leading-snug">
                          {preset.tagline}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Accent, Geometry & Taskbar Controls */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-md border border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#081226]/45 space-y-2.5">
                <span className="text-xs font-bold block">Couleur d’Accentuation</span>
                <div className="flex flex-wrap items-center gap-2">
                  {accentSwatches.map((sw) => (
                    <button
                      key={sw.id}
                      onClick={() => onUpdateTheme({ accentColor: sw.id })}
                      title={sw.label}
                      className={`w-6 h-6 rounded-full ${sw.bgClass} flex items-center justify-center transition-transform ${
                        themeState.accentColor === sw.id
                          ? 'scale-110 ring-2 ring-offset-2 ring-cyan-400 dark:ring-offset-slate-900'
                          : 'opacity-80 hover:opacity-100'
                      }`}
                    >
                      {themeState.accentColor === sw.id && <Check className="w-3 h-3 text-slate-950" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3.5 rounded-md border border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#081226]/45 space-y-2.5">
                <span className="text-xs font-bold block">Coins des Fenêtres</span>
                <div className="flex items-center gap-1 p-1 bg-slate-200/60 dark:bg-[#050a18]/65 rounded-sm text-[11px]">
                  {[
                    { id: 'rounded-2xl' as const, label: 'Arrondi' },
                    { id: 'rounded-xl' as const, label: 'Standard' },
                    { id: 'rounded-md' as const, label: 'Cyber Pro' },
                  ].map((r) => (
                    <button
                      key={r.id}
                      onClick={() => onUpdateTheme({ windowRadius: r.id })}
                      className={`flex-1 py-1 rounded-xs font-semibold transition-colors ${
                        themeState.windowRadius === r.id
                          ? 'bg-cyan-400 text-slate-950'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3.5 rounded-md border border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#081226]/45 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">Barre des Tâches</span>
                  <button
                    onClick={() => onUpdateTheme({ taskbarLocked: !themeState.taskbarLocked })}
                    className="flex items-center gap-1 text-[11px] font-semibold text-cyan-600 dark:text-cyan-300"
                  >
                    {themeState.taskbarLocked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                    <span>{themeState.taskbarLocked ? 'Verrouillée' : 'Libre'}</span>
                  </button>
                </div>
                <div className="grid grid-cols-4 gap-1 text-[11px]">
                  {[
                    { id: 'bottom' as const, label: 'Bas' },
                    { id: 'top' as const, label: 'Haut' },
                    { id: 'left' as const, label: 'Gauche' },
                    { id: 'right' as const, label: 'Droite' },
                  ].map((pos) => (
                    <button
                      key={pos.id}
                      disabled={themeState.taskbarLocked}
                      onClick={() => onUpdateTheme({ taskbarPosition: pos.id })}
                      className={`py-1 rounded-xs font-semibold transition-colors ${
                        (themeState.taskbarPosition || 'bottom') === pos.id
                          ? 'bg-cyan-400 text-slate-950'
                          : 'bg-slate-200/60 dark:bg-[#050a18]/65 disabled:opacity-40'
                      }`}
                    >
                      {pos.label}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Wallpapers */}
            <section className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-cyan-300">
                Fonds d’Écran Haute Définition
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {WALLPAPERS.map((wp) => {
                  const active = themeState.wallpaperId === wp.id;
                  return (
                    <button
                      key={wp.id}
                      onClick={() => {
                        onUpdateTheme({ wallpaperId: wp.id });
                        onNotify(`Fond d'écran défini : ${wp.name}`);
                      }}
                      className={`group rounded-md overflow-hidden border text-left transition-all ${
                        active
                          ? 'border-cyan-400 ring-2 ring-cyan-400/35'
                          : 'border-slate-200/60 dark:border-cyan-400/20 hover:border-cyan-400/60'
                      }`}
                    >
                      <div className={`h-20 w-full bg-gradient-to-br ${wp.fallbackGradient} relative overflow-hidden`}>
                        <img
                          src={wp.url}
                          alt={wp.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="p-2 bg-white/50 dark:bg-[#060e20]/60">
                        <div className="text-xs font-bold truncate">{wp.name}</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-300/75 truncate">{wp.subtitle}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {/* -----------------------------------------------------------------
            2. AFFICHAGE & MONITEUR (WAYLAND / VRR / HDR / LUMINOSITÉ)
           ----------------------------------------------------------------- */}
        {activeSection === 'display' && (
          <>
            <div className="border-b border-slate-200/60 dark:border-cyan-400/20 pb-3">
              <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
                Affichage & Configuration Moniteur (Wayland)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-300/80">
                Gérez la résolution, le taux de rafraîchissement, FreeSync/G-Sync (VRR), HDR10 et la luminosité en temps réel.
              </p>
            </div>

            <div className="p-4 rounded-md border border-cyan-400/30 bg-white/40 dark:bg-[#070f22]/50 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-9 rounded-sm border-2 border-cyan-400 bg-cyan-500/15 flex items-center justify-center text-[11px] font-mono font-bold text-cyan-300">
                  DP-1
                </div>
                <div>
                  <div className="text-xs font-bold">Écran Principal OLED 27" — DisplayPort 1.4</div>
                  <div className="text-[11px] font-mono text-slate-500 dark:text-cyan-300/80">
                    {resolution} · {refreshRate} · Échelle {displayScale}% · {vrrEnabled ? 'VRR Actif' : 'VRR Off'}
                  </div>
                </div>
              </div>
              <span className="px-2 py-1 rounded-xs text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-400">
                Principal
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="p-3 rounded-md border border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45 space-y-1.5">
                <span className="font-bold block">Résolution</span>
                <select
                  value={resolution}
                  onChange={(e) => {
                    setResolution(e.target.value);
                    onNotify(`Résolution écran appliquée : ${e.target.value}`);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-sm bg-white/70 dark:bg-[#050b18]/80 border border-slate-300/60 dark:border-cyan-400/30"
                >
                  <option>3840 × 2160 (16:9 4K UHD)</option>
                  <option>2560 × 1440 (16:9 QHD)</option>
                  <option>1920 × 1080 (16:9 Full HD)</option>
                  <option>3440 × 1440 (21:9 UltraWide)</option>
                </select>
              </label>

              <label className="p-3 rounded-md border border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45 space-y-1.5">
                <span className="font-bold block">Taux de rafraîchissement</span>
                <select
                  value={refreshRate}
                  onChange={(e) => {
                    setRefreshRate(e.target.value);
                    onNotify(`Fréquence d'écran réglée sur ${e.target.value}`);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-sm bg-white/70 dark:bg-[#050b18]/80 border border-slate-300/60 dark:border-cyan-400/30"
                >
                  <option>240 Hz</option>
                  <option>165 Hz</option>
                  <option>144 Hz</option>
                  <option>120 Hz</option>
                  <option>60 Hz</option>
                </select>
              </label>
            </div>

            {/* Live Brightness & Scale Sliders */}
            <div className="p-3.5 rounded-md border border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45 space-y-3 text-xs">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold flex items-center gap-1.5">
                    <Sun className="w-3.5 h-3.5 text-amber-400" /> Luminosité Écran (DDC/CI Temps Réel)
                  </span>
                  <span className="font-mono text-cyan-600 dark:text-cyan-300">{brightness}%</span>
                </div>
                <input
                  type="range"
                  min={35}
                  max={100}
                  value={brightness}
                  onChange={(e) => onChangeBrightness(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-200/50 dark:border-cyan-400/15">
                <div className="flex items-center justify-between">
                  <span className="font-bold">Mise à l’échelle fractionnaire Wayland</span>
                  <span className="font-mono text-cyan-600 dark:text-cyan-300">{displayScale}%</span>
                </div>
                <input
                  type="range"
                  min={100}
                  max={175}
                  step={25}
                  value={displayScale}
                  onChange={(e) => {
                    setDisplayScale(Number(e.target.value));
                    onNotify(`Échelle Wayland réglée sur ${e.target.value}%`);
                  }}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>
            </div>

            <div className="space-y-2">
              <ToggleRow
                title="Mode Nocturne (Filtre Lumière Bleue 3800K)"
                desc="Réduit la fatigue visuelle le soir en temps réel sur tout le bureau."
                checked={nightLight}
                onToggle={() => onToggleNightLight(!nightLight)}
              />
              <ToggleRow
                title="Fréquence Variable (Adaptive Sync / FreeSync / G-Sync)"
                desc="Supprime le tearing en jeu DirectX 12 et Vulkan sans latence V-Sync."
                checked={vrrEnabled}
                onToggle={() => {
                  setVrrEnabled(!vrrEnabled);
                  onNotify(`Adaptive Sync (VRR) ${!vrrEnabled ? 'activé' : 'désactivé'}.`);
                }}
              />
              <ToggleRow
                title="HDR10 Wayland (KWin Color Management)"
                desc="Plage dynamique étendue native pour les jeux Xbox Game Pass & Steam."
                checked={hdrEnabled}
                onToggle={() => {
                  setHdrEnabled(!hdrEnabled);
                  onNotify(`HDR10 Wayland ${!hdrEnabled ? 'activé' : 'désactivé'}.`);
                }}
              />
            </div>
          </>
        )}

        {/* -----------------------------------------------------------------
            3. RÉSEAU & WI-FI (NETWORKMANAGER / FIREWALLD / VPN)
           ----------------------------------------------------------------- */}
        {activeSection === 'network' && (
          <>
            <div className="border-b border-slate-200/60 dark:border-cyan-400/20 pb-3 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
                  Réseau, Wi-Fi 6E/7 & Pare-feu (NetworkManager)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-300/80">
                  Gérez vos connexions sans fil, DNS sécurisé, VPN WireGuard et pare-feu {osShortName}.
                </p>
              </div>
              <button
                onClick={() => onToggleWifi(!wifiEnabled)}
                className={`px-3 py-1.5 rounded-sm text-xs font-bold flex items-center gap-1.5 transition-colors ${
                  wifiEnabled
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-400/40'
                    : 'bg-slate-500/20 text-slate-400 border border-slate-500/30'
                }`}
              >
                {wifiEnabled ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
                <span>{wifiEnabled ? 'Wi-Fi Activé' : 'Wi-Fi Désactivé'}</span>
              </button>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-cyan-300">
                Réseaux Sans Fil Disponibles
              </div>
              <div className="space-y-1.5">
                {wifiNetworks.map((net) => {
                  const connected = wifiEnabled && activeWifiSsid === net.ssid;
                  return (
                    <button
                      key={net.ssid}
                      onClick={() => {
                        onToggleWifi(true);
                        onSelectWifiSsid(net.ssid);
                      }}
                      className={`w-full p-3 rounded-md border flex items-center justify-between text-xs transition-colors ${
                        connected
                          ? 'border-cyan-400 bg-cyan-500/15 text-slate-950 dark:text-white font-bold'
                          : 'border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45 hover:border-cyan-400/50'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Wifi className={`w-4 h-4 ${connected ? 'text-cyan-400' : 'text-slate-400'}`} />
                        <span>{net.ssid}</span>
                      </span>
                      <span className="font-mono text-[11px] text-slate-500 dark:text-cyan-300/85">
                        {connected ? `Connecté · ${net.speed}` : `${net.speed} · ${net.security}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="p-3 rounded-md border border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45 space-y-1.5">
                <span className="font-bold block">Serveur DNS Chiffré (DNS-over-HTTPS)</span>
                <select
                  value={dnsProvider}
                  onChange={(e) => {
                    setDnsProvider(e.target.value);
                    onNotify(`DNS système basculé vers ${e.target.value}`);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-sm bg-white/70 dark:bg-[#050b18]/80 border border-slate-300/60 dark:border-cyan-400/30"
                >
                  <option>Cloudflare 1.1.1.1 (DoH)</option>
                  <option>Quad9 9.9.9.9 (Sécurité Malware)</option>
                  <option>AdGuard DNS (Anti-Pub Natif)</option>
                  <option>Automatique (Routeur DHCP)</option>
                </select>
              </label>

              <div className="p-3 rounded-md border border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45 space-y-1">
                <span className="font-bold block">Ethernet Filaire (Realtek 2.5GbE)</span>
                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-300">
                  enp5s0 · Câble non branché · Wake-on-LAN prêt
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <ToggleRow
                title="Pare-feu Linux firewalld (Zone Domicile)"
                desc="Filtre les ports entrants tout en autorisant le jeu local, Steam Remote Play et Chromecast."
                checked={firewallEnabled}
                onToggle={() => {
                  setFirewallEnabled(!firewallEnabled);
                  onNotify(`Pare-feu firewalld ${!firewallEnabled ? 'activé' : 'désactivé'}.`);
                }}
              />
              <ToggleRow
                title="Tunnel VPN WireGuard (Noyau Linux Natif)"
                desc="Chiffrement ChaCha20 intégré au noyau avec perte de débit quasi nulle."
                checked={vpnEnabled}
                onToggle={() => {
                  setVpnEnabled(!vpnEnabled);
                  onNotify(`VPN WireGuard ${!vpnEnabled ? 'connecté (Paris-FR)' : 'déconnecté'}.`);
                }}
              />
            </div>
          </>
        )}

        {/* -----------------------------------------------------------------
            4. BLUETOOTH & PÉRIPHÉRIQUES (BLUEZ / SOURIS / CLAVIER)
           ----------------------------------------------------------------- */}
        {activeSection === 'bluetooth' && (
          <>
            <div className="border-b border-slate-200/60 dark:border-cyan-400/20 pb-3 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
                  Bluetooth 5.4, Souris, Clavier & Manettes
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-300/80">
                  Pile BlueZ 5.79, pilotes natifs manettes Xbox/DualSense et réglages périphériques.
                </p>
              </div>
              <button
                onClick={() => onToggleBluetooth(!bluetoothEnabled)}
                className={`px-3 py-1.5 rounded-sm text-xs font-bold flex items-center gap-1.5 transition-colors ${
                  bluetoothEnabled
                    ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-400/40'
                    : 'bg-slate-500/20 text-slate-400 border border-slate-500/30'
                }`}
              >
                {bluetoothEnabled ? <Bluetooth className="w-3.5 h-3.5" /> : <BluetoothOff className="w-3.5 h-3.5" />}
                <span>{bluetoothEnabled ? 'Bluetooth Activé' : 'Bluetooth Désactivé'}</span>
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-cyan-300">
                Appareils Jumelés ({connectedBtDevices.length} connectés)
              </div>
              {btDevices.map((dev) => {
                const isConnected = bluetoothEnabled && connectedBtDevices.includes(dev.name);
                return (
                  <div
                    key={dev.name}
                    className="p-3 rounded-md border border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">{dev.name}</div>
                      <div className="text-[11px] font-mono text-slate-500 dark:text-slate-300/80">
                        {dev.type} · Batterie {dev.battery}
                      </div>
                    </div>
                    <button
                      onClick={() => onToggleBtDevice(dev.name)}
                      className={`px-3 py-1 rounded-sm text-[11px] font-bold transition-colors ${
                        isConnected
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-400/40 hover:bg-rose-500/20 hover:text-rose-300'
                          : 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 hover:bg-cyan-400 hover:text-slate-950'
                      }`}
                    >
                      {isConnected ? 'Connecté' : 'Connecter'}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="p-3 rounded-md border border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45 space-y-1.5">
                <span className="font-bold flex items-center gap-1.5">
                  <Mouse className="w-3.5 h-3.5 text-cyan-400" /> Fréquence Souris (Libinput Raw)
                </span>
                <select
                  value={mouseDpiPolling}
                  onChange={(e) => {
                    setMouseDpiPolling(e.target.value);
                    onNotify(`Souris réglée : ${e.target.value} (Accélération désactivée)`);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-sm bg-white/70 dark:bg-[#050b18]/80 border border-slate-300/60 dark:border-cyan-400/30"
                >
                  <option>4000 Hz (Esport Sans-Fil)</option>
                  <option>1000 Hz (Gaming)</option>
                  <option>500 Hz (Équilibré)</option>
                </select>
              </label>

              <label className="p-3 rounded-md border border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45 space-y-1.5">
                <span className="font-bold flex items-center gap-1.5">
                  <Keyboard className="w-3.5 h-3.5 text-cyan-400" /> Disposition Clavier
                </span>
                <select
                  value={keyboardLayout}
                  onChange={(e) => {
                    setKeyboardLayout(e.target.value);
                    onNotify(`Disposition clavier : ${e.target.value}`);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-sm bg-white/70 dark:bg-[#050b18]/80 border border-slate-300/60 dark:border-cyan-400/30"
                >
                  <option>Français (AZERTY)</option>
                  <option>Français (AZERTY Variante OSS)</option>
                  <option>English (US QWERTY)</option>
                  <option>Français (Suisse / Canada)</option>
                </select>
              </label>
            </div>
          </>
        )}

        {/* -----------------------------------------------------------------
            5. SON & PIPEWIRE AUDIO
           ----------------------------------------------------------------- */}
        {activeSection === 'audio' && (
          <>
            <div className="border-b border-slate-200/60 dark:border-cyan-400/20 pb-3">
              <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
                Audio & Serveur PipeWire Low-Latency
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-300/80">
                Contrôlez le volume principal, les périphériques de sortie HD et la qualité studio PipeWire.
              </p>
            </div>

            <div className="p-4 rounded-md border border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45 space-y-4 text-xs">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold flex items-center gap-2">
                    <button
                      onClick={() => onToggleMute(!isMuted)}
                      className="p-1.5 rounded-sm bg-cyan-500/15 text-cyan-400 hover:bg-cyan-500/25"
                    >
                      {isMuted || volume === 0 ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                    <span>Volume Principal Système</span>
                  </span>
                  <span className="font-mono font-bold text-cyan-400">{isMuted ? 'Muet (0%)' : `${volume}%`}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={isMuted ? 0 : volume}
                  onChange={(e) => onChangeVolume(Number(e.target.value))}
                  onMouseUp={() => onTestSound(volume)}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200/50 dark:border-cyan-400/15">
                <label className="space-y-1.5">
                  <span className="font-bold flex items-center gap-1.5">
                    <Headphones className="w-3.5 h-3.5 text-cyan-400" /> Périphérique de Sortie
                  </span>
                  <select
                    value={audioOutput}
                    onChange={(e) => onChangeAudioOutput(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-sm bg-white/70 dark:bg-[#050b18]/80 border border-slate-300/60 dark:border-cyan-400/30"
                  >
                    <option value="Casque Sony WH-1000XM5 (LDAC)">Casque Sony WH-1000XM5 (LDAC)</option>
                    <option value="Haut-parleurs Realtek ALC1220 HD">Haut-parleurs Realtek ALC1220 HD</option>
                    <option value="NVIDIA HDMI / DisplayPort Audio">NVIDIA HDMI / DisplayPort Audio</option>
                  </select>
                </label>

                <label className="space-y-1.5">
                  <span className="font-bold block">Fréquence PipeWire Quantum</span>
                  <select
                    value={pipewireRate}
                    onChange={(e) => {
                      setPipewireRate(e.target.value);
                      onNotify(`PipeWire configuré sur ${e.target.value}`);
                    }}
                    className="w-full px-2.5 py-1.5 rounded-sm bg-white/70 dark:bg-[#050b18]/80 border border-slate-300/60 dark:border-cyan-400/30"
                  >
                    <option>48 kHz · 24-bit (Faible latence)</option>
                    <option>96 kHz · 32-bit Float (Studio Pro)</option>
                    <option>44.1 kHz · 16-bit (Standard)</option>
                  </select>
                </label>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-200/50 dark:border-cyan-400/15">
                <div className="flex items-center justify-between">
                  <span className="font-bold">Gain Microphone d’Entrée</span>
                  <span className="font-mono text-cyan-400">{micVolume}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={micVolume}
                  onChange={(e) => setMicVolume(Number(e.target.value))}
                  className="w-full accent-fuchsia-400 cursor-pointer"
                />
              </div>

              <button
                onClick={() => onTestSound(volume)}
                className="px-3.5 py-1.5 rounded-sm bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs transition-colors"
              >
                Tester la sortie audio (Signal PipeWire)
              </button>
            </div>

            <ToggleRow
              title="Suppression de bruit RNNoise IA (PipeWire)"
              desc="Filtre automatiquement les bruits de clavier et ventilateurs sur Discord, Teams et OBS."
              checked={noiseCancel}
              onToggle={() => {
                setNoiseCancel(!noiseCancel);
                onNotify(`Filtre micro RNNoise ${!noiseCancel ? 'activé' : 'désactivé'}.`);
              }}
            />
          </>
        )}

        {/* -----------------------------------------------------------------
            6. ÉNERGIE & PERFORMANCES CPU
           ----------------------------------------------------------------- */}
        {activeSection === 'power' && (
          <>
            <div className="border-b border-slate-200/60 dark:border-cyan-400/20 pb-3">
              <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
                Gestion de l’Énergie & Ordonnanceur CPU {osShortName}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-300/80">
                Choisissez votre profil énergétique système et optimisez les fréquences CPU pour le jeu ou le silence.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              {[
                {
                  id: 'power-saver' as const,
                  title: 'Économie d’énergie',
                  desc: 'Silence maximal et autonomie prolongée sur PC portable.',
                },
                {
                  id: 'balanced' as const,
                  title: 'Équilibré (Standard)',
                  desc: 'Ajuste dynamiquement les fréquences selon la charge.',
                },
                {
                  id: 'performance' as const,
                  title: `Performances ${osShortName}`,
                  desc: 'Latence minimale, boost turbo complet pour DirectX 12 & 3D.',
                },
              ].map((prof) => (
                <button
                  key={prof.id}
                  onClick={() => {
                    setPowerProfile(prof.id);
                    onNotify(`Profil d'énergie activé : ${prof.title}`);
                  }}
                  className={`p-3.5 rounded-md border text-left transition-all ${
                    powerProfile === prof.id
                      ? 'border-cyan-400 bg-cyan-500/15 ring-1 ring-cyan-400/40'
                      : 'border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45 hover:border-cyan-400/50'
                  }`}
                >
                  <div className="font-bold text-slate-900 dark:text-white flex items-center justify-between">
                    <span>{prof.title}</span>
                    {powerProfile === prof.id && <Check className="w-3.5 h-3.5 text-cyan-400" />}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-300/80 mt-1">{prof.desc}</p>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="p-3 rounded-md border border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45 space-y-1.5">
                <span className="font-bold flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-cyan-400" /> Gouverneur CPU Noyau {osShortName}
                </span>
                <select
                  value={cpuGovernor}
                  onChange={(e) => {
                    setCpuGovernor(e.target.value);
                    onNotify(`Gouverneur CPU appliqué : ${e.target.value}`);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-sm bg-white/70 dark:bg-[#050b18]/80 border border-slate-300/60 dark:border-cyan-400/30"
                >
                  <option value="schedutil-aether">schedutil ({osShortName} fsync — Recommandé)</option>
                  <option value="performance">performance (Fréquence maximale constante)</option>
                  <option value="powersave">powersave (Éco thermique)</option>
                </select>
              </label>

              <label className="p-3 rounded-md border border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45 space-y-1.5">
                <span className="font-bold block">Extinction automatique de l’écran</span>
                <select
                  value={screenDimMinutes}
                  onChange={(e) => setScreenDimMinutes(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-sm bg-white/70 dark:bg-[#050b18]/80 border border-slate-300/60 dark:border-cyan-400/30"
                >
                  <option>5 minutes</option>
                  <option>15 minutes</option>
                  <option>30 minutes</option>
                  <option>Jamais</option>
                </select>
              </label>
            </div>

            <ToggleRow
              title={`Feral GameMode Automatique (Noyau ${osShortName})`}
              desc="Bascule automatiquement les priorités I/O et CPU dès qu’un jeu .exe ou Xbox Game Pass est lancé."
              checked={gamemodeAuto}
              onToggle={() => {
                setGamemodeAuto(!gamemodeAuto);
                onNotify(`Feral GameMode ${!gamemodeAuto ? 'activé' : 'désactivé'}.`);
              }}
            />
          </>
        )}

        {/* -----------------------------------------------------------------
            7. GAMING, PROTON-GE & COMPATIBILITÉ WINDOWS (.EXE)
           ----------------------------------------------------------------- */}
        {activeSection === 'gaming' && (
          <>
            <div className="border-b border-slate-200/60 dark:border-cyan-400/20 pb-3">
              <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
                Gaming {osShortName}, Proton-GE & Compatibilité Windows (.exe)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-300/80">
                Configurez le pont Win32, DirectX 12 vers Vulkan, les pilotes GPU et les outils Gaming {osShortName}.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="p-3 rounded-md border border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45 space-y-1.5">
                <span className="font-bold block">Version Proton / Wine par défaut</span>
                <select
                  value={protonVersion}
                  onChange={(e) => {
                    setProtonVersion(e.target.value);
                    onNotify(`Moteur Proton par défaut : ${e.target.value}`);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-sm bg-white/70 dark:bg-[#050b18]/80 border border-slate-300/60 dark:border-cyan-400/30"
                >
                  <option>GE-Proton9-20 (AetherOS Optimized)</option>
                  <option>Proton Experimental (Valve Bleeding-Edge)</option>
                  <option>Wine-Staging-TKG 9.21 (Fsync + NTSync)</option>
                </select>
              </label>

              <label className="p-3 rounded-md border border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45 space-y-1.5">
                <span className="font-bold block">Branche Pilotes GPU ({osShortName} Driver Manager)</span>
                <select
                  value={gpuDriverBranch}
                  onChange={(e) => {
                    setGpuDriverBranch(e.target.value);
                    onNotify(`Branche pilotes GPU sélectionnée : ${e.target.value}`);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-sm bg-white/70 dark:bg-[#050b18]/80 border border-slate-300/60 dark:border-cyan-400/30"
                >
                  <option>NVIDIA 565.77 Open + Mesa Vulkan 24.3</option>
                  <option>AMD RADV Mesa 24.3-git (AetherOS Gaming)</option>
                  <option>Intel Arc Xe Vulkan ANV</option>
                </select>
              </label>
            </div>

            <div className="space-y-2">
              <ToggleRow
                title="Pont Natif Windows Win32 (.exe / .msi) & DirectX 12"
                desc="Traduit les appels DirectX 11/12 vers Vulkan 1.3 sans machine virtuelle."
                checked={themeState.protonBridgeEnabled}
                onToggle={() => {
                  onUpdateTheme({ protonBridgeEnabled: !themeState.protonBridgeEnabled });
                  onNotify(
                    `Pont Win32 Proton ${!themeState.protonBridgeEnabled ? 'activé' : 'mis en pause'}.`
                  );
                }}
              />
              <ToggleRow
                title="Compilation Asynchrone des Shaders (DXVK / VKD3D Async)"
                desc="Élimine les micro-saccades au lancement des jeux DirectX et Unreal Engine 5."
                checked={dxvkAsync}
                onToggle={() => setDxvkAsync(!dxvkAsync)}
              />
              <ToggleRow
                title="GameScope Micro-Compositeur (FSR / HDR / Upscaling)"
                desc="Isole les jeux plein écran et applique FSR / DLSS même sur les titres anciens."
                checked={gamescopeEnabled}
                onToggle={() => setGamescopeEnabled(!gamescopeEnabled)}
              />
              <ToggleRow
                title="Overlay FPS MangoHud (GPU / CPU / Frametime)"
                desc="Affiche les FPS et températures en temps réel dans les jeux Steam & Xbox."
                checked={mangohudEnabled}
                onToggle={() => {
                  setMangohudEnabled(!mangohudEnabled);
                  onNotify(`Overlay MangoHud ${!mangohudEnabled ? 'activé' : 'désactivé'}.`);
                }}
              />
            </div>
          </>
        )}

        {/* -----------------------------------------------------------------
            8. GESTION DES FENÊTRES & BUREAUX VIRTUELS
           ----------------------------------------------------------------- */}
        {activeSection === 'windows' && (
          <>
            <div className="border-b border-slate-200/60 dark:border-cyan-400/20 pb-3">
              <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
                Gestion des Fenêtres, Pavage & Bureaux Virtuels
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-300/80">
                Basculez entre le comportement Windows Snap classique et le pavage automatique Linux Hyprland/KWin.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <button
                onClick={() => onUpdateTheme({ layoutMode: 'floating' })}
                className={`p-3.5 rounded-md border text-left transition-all ${
                  themeState.layoutMode === 'floating'
                    ? 'border-cyan-400 bg-cyan-500/15 ring-1 ring-cyan-400/40'
                    : 'border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45'
                }`}
              >
                <div className="font-bold text-slate-900 dark:text-white">Mode Flottant + Windows Snap</div>
                <p className="text-[11px] text-slate-500 dark:text-slate-300/80 mt-1">
                  Glissez librement vos fenêtres et ancrez-les en 1/2 ou 1/4 d’écran dans les angles.
                </p>
              </button>

              <button
                onClick={() => {
                  onUpdateTheme({ layoutMode: 'tiling' });
                  onTileAllWindows();
                }}
                className={`p-3.5 rounded-md border text-left transition-all ${
                  themeState.layoutMode === 'tiling'
                    ? 'border-cyan-400 bg-cyan-500/15 ring-1 ring-cyan-400/40'
                    : 'border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45'
                }`}
              >
                <div className="font-bold text-slate-900 dark:text-white">Pavage Automatique (Auto-Tiling)</div>
                <p className="text-[11px] text-slate-500 dark:text-slate-300/80 mt-1">
                  Organise instantanément toutes vos fenêtres ouvertes sans chevauchement.
                </p>
              </button>
            </div>

            <div className="p-3.5 rounded-md border border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45 space-y-2.5 text-xs">
              <div className="font-bold">Bureau Virtuel Actif ({activeWorkspace}/3)</div>
              <div className="grid grid-cols-3 gap-2">
                {[1, 2, 3].map((ws) => (
                  <button
                    key={ws}
                    onClick={() => onChangeWorkspace(ws)}
                    className={`py-2 rounded-sm font-bold transition-colors ${
                      activeWorkspace === ws
                        ? 'bg-cyan-400 text-slate-950'
                        : 'bg-slate-200/60 dark:bg-[#050b18]/65 hover:border-cyan-400'
                    }`}
                  >
                    Bureau Virtuel {ws}
                  </button>
                ))}
              </div>
            </div>

            <ToggleRow
              title="Raccourcis Clavier Hyprland / KWin (Super + Flèches)"
              desc="Active le déplacement rapide des fenêtres et le changement d’espace de travail au clavier."
              checked={themeState.autoTilingKeybinds}
              onToggle={() => onUpdateTheme({ autoTilingKeybinds: !themeState.autoTilingKeybinds })}
            />
          </>
        )}

        {/* -----------------------------------------------------------------
            9. STOCKAGE BTRFS & MISES À JOUR AUTOMATIQUES (NOBARA + LYRA IA)
           ----------------------------------------------------------------- */}
        {activeSection === 'storage' && (
          <>
            <div className="border-b border-slate-200/60 dark:border-cyan-400/20 pb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
                  Mises à jour Automatiques (Sécurité Nobara & Lyra IA) & Stockage Btrfs
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-300/80">
                  Mises à jour de sécurité automatiques basées sur Nobara Linux (nobara-sync + dnf5) et actualisation régulière du moteur local Lyra IA.
                </p>
              </div>
              <button
                onClick={onRunNobaraUpdate}
                disabled={isUpdatingNobara}
                className="px-3.5 py-1.5 rounded-sm bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isUpdatingNobara ? 'animate-spin' : ''}`} />
                <span>{isUpdatingNobara ? 'Nobara Sync en cours...' : 'Synchroniser Nobara'}</span>
              </button>
            </div>

            {/* Automatic System Security Updates based on Nobara Linux */}
            <section className="p-4 rounded-md border border-emerald-400/35 bg-emerald-500/10 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div>
                    <div className="font-bold text-slate-900 dark:text-emerald-200">
                      Sécurité Automatique {osShortName} (Base Nobara Linux 44 · nobara-sync)
                    </div>
                    <div className="text-[11px] font-mono text-slate-600 dark:text-emerald-300/85">
                      {autoUpdateState.nobaraLastSync} · {autoUpdateState.nobaraSecurityPatchesApplied} correctifs CVE appliqués
                    </div>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-xs text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                  {autoUpdateState.nobaraAutoSecurity ? 'AUTO-SÉCURITÉ ACTIVE' : 'MANUEL'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <label className="p-2.5 rounded-sm bg-white/45 dark:bg-[#060f22]/65 border border-slate-200/60 dark:border-cyan-400/20 space-y-1">
                  <span className="font-bold block">Canal de mises à jour Nobara</span>
                  <select
                    value={autoUpdateState.nobaraChannel}
                    onChange={(e) =>
                      onUpdateAutoUpdate({
                        nobaraChannel: e.target.value as AutoUpdateState['nobaraChannel'],
                      })
                    }
                    className="w-full px-2 py-1 rounded-xs bg-white/75 dark:bg-[#050b18]/85 border border-slate-300/60 dark:border-cyan-400/30"
                  >
                    <option value="security-auto">Sécurité & Noyau Automatique (Nobara CVE)</option>
                    <option value="full-nobara-auto">Complet Automatique (Nobara + GPU + Proton-GE)</option>
                    <option value="manual">Vérification manuelle uniquement</option>
                  </select>
                </label>

                <label className="p-2.5 rounded-sm bg-white/45 dark:bg-[#060f22]/65 border border-slate-200/60 dark:border-cyan-400/20 space-y-1">
                  <span className="font-bold block">Fréquence systemd-timer (nobara-sync)</span>
                  <select
                    value={autoUpdateState.nobaraFrequency}
                    onChange={(e) =>
                      onUpdateAutoUpdate({
                        nobaraFrequency: e.target.value as AutoUpdateState['nobaraFrequency'],
                      })
                    }
                    className="w-full px-2 py-1 rounded-xs bg-white/75 dark:bg-[#050b18]/85 border border-slate-300/60 dark:border-cyan-400/30"
                  >
                    <option value="every-6h">Toutes les 6 heures (Haute Sécurité)</option>
                    <option value="daily">Quotidienne en arrière-plan (Recommandé)</option>
                    <option value="on-boot">À chaque démarrage du PC</option>
                  </select>
                </label>
              </div>

              <div className="space-y-2">
                <ToggleRow
                  title="Mises à jour de sécurité automatiques Nobara (dnf5-automatic + nobara-sync)"
                  desc="Installe silencieusement les correctifs de sécurité noyau, Mesa/NVIDIA, OpenSSL et Wine/Proton sans interrompre votre travail."
                  checked={autoUpdateState.nobaraAutoSecurity}
                  onToggle={() =>
                    onUpdateAutoUpdate({ nobaraAutoSecurity: !autoUpdateState.nobaraAutoSecurity })
                  }
                />
                <ToggleRow
                  title="Snapshot Btrfs instantané avant chaque mise à jour automatique"
                  desc="Crée un point de restauration système en 0,2 s avant chaque correctif Nobara pour une fiabilité irréprochable."
                  checked={autoUpdateState.btrfsSnapshotBeforeUpdate}
                  onToggle={() =>
                    onUpdateAutoUpdate({
                      btrfsSnapshotBeforeUpdate: !autoUpdateState.btrfsSnapshotBeforeUpdate,
                    })
                  }
                />
              </div>
            </section>

            {/* Automatic Regular Local AI Updates for Lyra */}
            <section className="p-4 rounded-md border border-fuchsia-400/35 bg-gradient-to-r from-cyan-500/10 via-indigo-500/10 to-fuchsia-500/12 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-fuchsia-400 shrink-0" />
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">
                      Mises à jour Automatiques — Lyra IA Locale ({autoUpdateState.lyraModelVersion})
                    </div>
                    <div className="text-[11px] font-mono text-slate-600 dark:text-cyan-300/85">
                      {autoUpdateState.lyraLastSync} · Packs signés CD-Tech · Exécution 100 % locale
                    </div>
                  </div>
                </div>
                <button
                  onClick={onRunLyraUpdate}
                  disabled={isUpdatingLyra}
                  className="px-3 py-1.5 rounded-sm bg-gradient-to-r from-cyan-400 to-fuchsia-500 hover:brightness-110 text-slate-950 font-bold text-[11px] flex items-center gap-1.5 transition-all disabled:opacity-60"
                >
                  <Download className={`w-3.5 h-3.5 ${isUpdatingLyra ? 'animate-bounce' : ''}`} />
                  <span>{isUpdatingLyra ? 'Mise à jour Lyra...' : 'Mettre à jour Lyra IA'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-center">
                <ToggleRow
                  title="Mises à jour régulières automatiques de Lyra"
                  desc="Actualise automatiquement ses commandes système, compétences locales et définitions de sécurité sans partager vos données."
                  checked={autoUpdateState.lyraAutoUpdate}
                  onToggle={() =>
                    onUpdateAutoUpdate({ lyraAutoUpdate: !autoUpdateState.lyraAutoUpdate })
                  }
                />
                <label className="p-3 rounded-md bg-white/45 dark:bg-[#060f22]/65 border border-slate-200/60 dark:border-cyan-400/20 space-y-1">
                  <span className="font-bold block">Cadence des mises à jour Lyra IA</span>
                  <select
                    value={autoUpdateState.lyraFrequency}
                    onChange={(e) =>
                      onUpdateAutoUpdate({
                        lyraFrequency: e.target.value as AutoUpdateState['lyraFrequency'],
                      })
                    }
                    className="w-full px-2 py-1.5 rounded-xs bg-white/75 dark:bg-[#050b18]/85 border border-slate-300/60 dark:border-cyan-400/30"
                  >
                    <option value="daily">Quotidienne (Compétences & Sécurité)</option>
                    <option value="weekly">Hebdomadaire (Poids neuraux locaux)</option>
                  </select>
                </label>
              </div>

              {/* Ollama Local LLM Status Link */}
              <div className="p-2.5 rounded-sm bg-white/45 dark:bg-[#060f22]/65 border border-slate-200/60 dark:border-cyan-400/20 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Server className="w-4 h-4 text-cyan-400 shrink-0" />
                  <div>
                    <div className="font-bold">
                      Pont LLM Local Ollama ({ollamaConfig.model})
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-300/80">
                      {ollamaConnected
                        ? `Connecté en loopback sur ${ollamaConfig.endpoint}`
                        : `Prêt sur ${ollamaConfig.endpoint} (démarrage local requis)`}
                    </div>
                  </div>
                </div>
                <button
                  onClick={onOpenLyra}
                  className="px-2.5 py-1 rounded-sm bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-600 dark:text-cyan-300 font-bold text-[11px]"
                >
                  Configurer dans Lyra
                </button>
              </div>
            </section>

            {/* Real Interactive Btrfs Snapshot Manager */}
            <section className="p-4 rounded-md border border-cyan-400/35 bg-white/45 dark:bg-[#061126]/60 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <History className="w-4 h-4 text-cyan-400 shrink-0" />
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">
                      Gestionnaire de Snapshots Btrfs (Sauvegarde & Restauration Réelle)
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-300/80">
                      Capture l’état complet de {osShortName} (thème, fichiers VFS, paquets, réglages) et restaure en 0,2 s.
                    </div>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-xs text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 border border-cyan-400/35">
                  {btrfsSnapshots.length} / 8 snapshots
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={newSnapshotLabel}
                  onChange={(e) => setNewSnapshotLabel(e.target.value)}
                  placeholder="Nom du point de restauration (ex: Avant installation pilote)..."
                  className="flex-1 min-w-[200px] px-2.5 py-1.5 rounded-sm bg-white/75 dark:bg-[#050b18]/85 border border-slate-300/60 dark:border-cyan-400/30 text-xs"
                />
                <button
                  onClick={() => {
                    onCreateBtrfsSnapshot(newSnapshotLabel.trim() || undefined, 'manual');
                    setNewSnapshotLabel('');
                  }}
                  className="px-3.5 py-1.5 rounded-sm bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Créer un Snapshot maintenant</span>
                </button>
              </div>

              {btrfsSnapshots.length === 0 ? (
                <div className="p-3 rounded-sm bg-white/30 dark:bg-[#040a18]/50 border border-dashed border-cyan-400/25 text-center text-[11px] text-slate-500 dark:text-slate-400">
                  Aucun snapshot enregistré. Cliquez sur « Créer un Snapshot maintenant » ou lancez une mise à jour Nobara.
                </div>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {btrfsSnapshots.map((snap) => (
                    <div
                      key={snap.id}
                      className="p-2.5 rounded-sm bg-white/55 dark:bg-[#040c1d]/75 border border-slate-200/70 dark:border-cyan-400/25 flex flex-wrap items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold font-mono text-slate-900 dark:text-cyan-100">
                            {snap.name}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded-xs text-[9px] font-mono font-bold border ${
                              snap.reason === 'nobara-auto'
                                ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-600 dark:text-emerald-300'
                                : snap.reason === 'lyra'
                                  ? 'bg-fuchsia-500/15 border-fuchsia-400/35 text-fuchsia-600 dark:text-fuchsia-300'
                                  : 'bg-cyan-500/15 border-cyan-400/35 text-cyan-600 dark:text-cyan-300'
                            }`}
                          >
                            {snap.reason === 'nobara-auto'
                              ? 'Auto Nobara'
                              : snap.reason === 'lyra'
                                ? 'Lyra IA'
                                : 'Manuel'}
                          </span>
                        </div>
                        <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                          {snap.createdAt} · {snap.sizeLabel} · {snap.state.vfs.length} nœuds VFS · Thème : {snap.state.themeState.themePresetId}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => onRestoreBtrfsSnapshot(snap.id)}
                          className="px-2.5 py-1 rounded-sm bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/45 text-emerald-700 dark:text-emerald-300 font-bold text-[11px] flex items-center gap-1 transition-colors"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Restaurer</span>
                        </button>
                        <button
                          onClick={() => onDeleteBtrfsSnapshot(snap.id)}
                          title="Supprimer ce snapshot"
                          className="p-1.5 rounded-sm bg-white/40 dark:bg-white/5 hover:bg-rose-500/25 border border-slate-300/50 dark:border-white/10 text-slate-500 dark:text-slate-300 hover:text-rose-400 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Btrfs NVMe Storage */}
            <div className="p-3.5 rounded-md border border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold">Disque Système NVMe — Samsung 990 PRO 2 To (Btrfs)</span>
                <span className="font-mono text-cyan-400">342 Go / 2000 Go (17%)</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-slate-200/60 dark:bg-slate-800 overflow-hidden">
                <div className="h-full w-[17%] bg-gradient-to-r from-cyan-400 via-indigo-500 to-fuchsia-500" />
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1 text-[11px] font-mono text-slate-500 dark:text-slate-300">
                <div>@root : 18,4 Go</div>
                <div>@home : 112 Go</div>
                <div>Jeux .exe : 211 Go</div>
              </div>
            </div>

            <label className="block p-3 rounded-md border border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45 space-y-1.5 text-xs">
              <span className="font-bold block">Compression Transparente Btrfs</span>
              <select
                value={btrfsCompression}
                onChange={(e) => {
                  setBtrfsCompression(e.target.value);
                  onNotify(`Compression Btrfs configurée : ${e.target.value}`);
                }}
                className="w-full px-2.5 py-1.5 rounded-sm bg-white/70 dark:bg-[#050b18]/80 border border-slate-300/60 dark:border-cyan-400/30"
              >
                <option>zstd:3 (Recommandé — Rapide & -25% espace)</option>
                <option>zstd:1 (Latence minimale SSD NVMe)</option>
                <option>lzo (Ultra-léger CPU)</option>
                <option>Désactivée</option>
              </select>
            </label>

            <ToggleRow
              title="fstrim.timer Hebdomadaire Automatique (SSD NVMe)"
              desc="Maintient les performances d’écriture SSD à 100% automatiquement en arrière-plan."
              checked={autoTrim}
              onToggle={() => setAutoTrim(!autoTrim)}
            />
          </>
        )}

        {/* -----------------------------------------------------------------
            10. UTILISATEURS, SÉCURITÉ & CONFIDENTIALITÉ
           ----------------------------------------------------------------- */}
        {activeSection === 'security' && (
          <>
            <div className="border-b border-slate-200/60 dark:border-cyan-400/20 pb-3">
              <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
                Utilisateurs, Sécurité & Confidentialité
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-300/80">
                Gérez votre session locale, l’isolation sandbox Flatpak/Win32 et la politique Zéro Télémétrie.
              </p>
            </div>

            <div className="p-4 rounded-md border border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-md bg-gradient-to-br from-cyan-400 via-indigo-500 to-fuchsia-500 text-white font-bold font-display flex items-center justify-center">
                  {activeUser === 'guest' ? 'IN' : 'CD'}
                </div>
                <div>
                  <div className="text-sm font-bold flex items-center gap-2 flex-wrap">
                    <span>
                      {activeUser === 'guest'
                        ? 'Invité (guest@aether-sandbox)'
                        : 'Cédric (cedric@aether-workstation)'}
                    </span>
                    <span className="px-1.5 py-0.5 text-[10px] font-mono rounded-xs bg-cyan-500/20 text-cyan-600 dark:text-cyan-300">
                      {activeUser === 'guest' ? 'sandbox' : 'wheel / sudo'}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-300/80">
                    Compte local hors-ligne · Aucun compte Microsoft ou cloud requis
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onSwitchUser(activeUser === 'cedric' ? 'guest' : 'cedric')}
                  className="px-2.5 py-1.5 rounded-sm bg-white/50 dark:bg-white/10 hover:bg-cyan-400/20 border border-slate-300/60 dark:border-cyan-400/30 text-xs font-semibold flex items-center gap-1.5"
                >
                  <User className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{activeUser === 'cedric' ? 'Passer en Invité' : 'Passer en Cédric'}</span>
                </button>
                <button
                  onClick={onLockSession}
                  className="px-3 py-1.5 rounded-sm bg-gradient-to-r from-cyan-400 to-fuchsia-500 hover:brightness-110 text-slate-950 font-bold text-xs flex items-center gap-1.5"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Verrouiller (Alt+⇧+L)</span>
                </button>
              </div>
            </div>

            {/* SHA-256 Session PIN Protection */}
            <form
              onSubmit={handleSaveSessionPin}
              className="p-4 rounded-md border border-cyan-400/30 bg-white/45 dark:bg-[#061126]/60 space-y-3 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-cyan-400 shrink-0" />
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">
                      Verrouillage de Session par Code PIN (Hash SHA-256 Local)
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-300/80">
                      Votre code PIN n’est jamais stocké en clair (empreinte cryptographique Web Crypto SHA-256).
                    </div>
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-xs text-[10px] font-mono font-bold border ${
                    sessionPinHash
                      ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-600 dark:text-emerald-300'
                      : 'bg-slate-500/15 border-slate-400/30 text-slate-500 dark:text-slate-300'
                  }`}
                >
                  {sessionPinHash ? 'PIN SHA-256 ACTIF' : 'AUCUN PIN DÉFINI'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-end">
                <label className="space-y-1">
                  <span className="text-[10px] font-mono text-slate-500 dark:text-slate-300">
                    Nouveau PIN (4 à 8 chiffres)
                  </span>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={8}
                    value={pinDraft}
                    onChange={(e) => setPinDraft(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="••••"
                    className="w-full px-2.5 py-1.5 rounded-sm bg-white/80 dark:bg-[#040a18] border border-slate-300/60 dark:border-cyan-400/35 font-mono"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[10px] font-mono text-slate-500 dark:text-slate-300">
                    Confirmer le PIN
                  </span>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={8}
                    value={pinConfirmDraft}
                    onChange={(e) => setPinConfirmDraft(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="••••"
                    className="w-full px-2.5 py-1.5 rounded-sm bg-white/80 dark:bg-[#040a18] border border-slate-300/60 dark:border-cyan-400/35 font-mono"
                  />
                </label>
                <div className="flex items-center gap-1.5">
                  <button
                    type="submit"
                    className="flex-1 px-3 py-1.5 rounded-sm bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs"
                  >
                    {sessionPinHash ? 'Modifier PIN' : 'Activer PIN'}
                  </button>
                  {sessionPinHash && (
                    <button
                      type="button"
                      onClick={() => {
                        onSetSessionPinHash(null);
                        setPinFeedback('Code PIN désactivé.');
                        onNotify('Code PIN de session supprimé.');
                      }}
                      className="px-2.5 py-1.5 rounded-sm bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/40 text-rose-600 dark:text-rose-300 font-bold text-xs"
                    >
                      Retirer
                    </button>
                  )}
                </div>
              </div>

              {pinFeedback && (
                <div className="text-[11px] font-mono text-cyan-600 dark:text-cyan-300">
                  {pinFeedback}
                </div>
              )}
            </form>

            <div className="space-y-2">
              <ToggleRow
                title="Politique Zéro Télémétrie (100% Local)"
                desc="Bloque les traceurs Windows/Microsoft et désactive toute collecte de diagnostics."
                checked={zeroTelemetry}
                onToggle={() => {
                  const next = !zeroTelemetry;
                  setZeroTelemetry(next);
                  onChangeDistroConfig({
                    ...distroConfig,
                    telemetryPolicy: next ? 'Zéro Télémétrie (100% Local)' : 'Diagnostics Anonymes Kernel',
                  });
                }}
              />
              <ToggleRow
                title="Isolation Bac à Sable (Flatpak + Conteneur Win32)"
                desc="Empêche les exécutables .exe inconnus d’accéder aux fichiers système /etc et /boot."
                checked={flatpakSandbox}
                onToggle={() => setFlatpakSandbox(!flatpakSandbox)}
              />
              <ToggleRow
                title="Connexion Automatique de la Session (SDDM)"
                desc="Démarre directement sur le bureau Cyberpunk après le logo UEFI."
                checked={autoLogin}
                onToggle={() => setAutoLogin(!autoLogin)}
              />
              <ToggleRow
                title="Notifications Système Bureau"
                desc="Affiche les alertes de connexion Bluetooth, mises à jour et exécution .exe."
                checked={notificationsEnabled}
                onToggle={() => onToggleNotifications(!notificationsEnabled)}
              />
            </div>

            <div className="p-3 rounded-md border border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45 flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300">
              <Bell className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>UEFI SecureBoot v2.10 vérifié · SELinux en mode ciblé compatible Proton-GE.</span>
            </div>
          </>
        )}

        {/* -----------------------------------------------------------------
            11. À PROPOS DE CE SYSTÈME (CENTRE D'INFORMATIONS AETHEROS)
           ----------------------------------------------------------------- */}
        {activeSection === 'about' && (
          <>
            <div className="border-b border-slate-200/60 dark:border-cyan-400/20 pb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
                  À propos de ce système (Centre d’Informations {osShortName})
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-300/80">
                  Spécifications logicielles et matérielles complètes de votre poste hybride.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={copySystemInfo}
                  className="px-3 py-1.5 rounded-sm bg-white/50 dark:bg-[#081226]/65 border border-slate-300/60 dark:border-cyan-400/30 text-xs font-semibold flex items-center gap-1.5 hover:border-cyan-400"
                >
                  <Copy className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Copier les infos</span>
                </button>
                <button
                  onClick={onTriggerUefiReboot}
                  className="px-3 py-1.5 rounded-sm bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Redémarrer UEFI</span>
                </button>
              </div>
            </div>

            <div className="p-4 rounded-md border border-cyan-400/35 bg-gradient-to-r from-cyan-500/12 via-indigo-500/12 to-fuchsia-500/12 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <svg viewBox="0 0 120 120" className="w-14 h-14 shrink-0">
                  <polygon points="22,14 56,14 56,56 14,56 14,22" fill="#00f0ff" />
                  <polygon points="64,14 98,14 106,22 106,56 64,56" fill="#6366f1" />
                  <polygon points="14,64 56,64 56,106 22,106 14,98" fill="#06b6d4" />
                  <polygon points="64,64 106,64 106,98 98,106 64,106" fill="#d946ef" />
                  <circle cx="60" cy="60" r="14" fill="#040710" />
                  <path d="M60 50L68 60L60 70L52 60Z" fill="#00f0ff" />
                </svg>
                <div>
                  <div className="text-lg font-bold font-display tracking-wide text-slate-900 dark:text-white">
                    {distroConfig.distroName}
                  </div>
                  <div className="text-xs font-mono text-cyan-600 dark:text-cyan-300">
                    Système Hybride Linux & Windows · Compatible 100% .exe & Xbox Game Pass
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-sm bg-[#050b18]/65 border border-cyan-400/30">
                <CdTechLogo className="w-6 h-6 shrink-0" />
                <span className="text-xs font-bold font-display tracking-wide text-cyan-200">
                  Propulsé par CD-Tech
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              {[
                { k: 'Système d’exploitation', v: distroConfig.distroName },
                { k: 'Éditeur / Propulsion', v: 'AetherOS propulsé par CD-Tech' },
                { k: 'Environnement de bureau', v: `${osShortName} Cyberpunk Glass (Wayland)` },
                { k: 'Serveur graphique', v: 'Wayland (KWin 6 + VRR + HDR10)' },
                { k: 'Version du Noyau', v: distroConfig.kernelFlavor },
                { k: 'Couche Windows (.exe)', v: distroConfig.winSubsystem },
                { k: 'Gestionnaire de paquets', v: distroConfig.packageManager },
                { k: 'Système de fichiers', v: distroConfig.filesystemType },
                { k: 'Processeur', v: 'AMD Ryzen 7 7800X3D (16 Threads @ 5.0 GHz)' },
                { k: 'Carte Graphique', v: 'NVIDIA GeForce RTX 4080 SUPER · Vulkan 1.3' },
                { k: 'Mémoire Vive (RAM)', v: `32 Go DDR5-6000 (${liveRamMb} Mo utilisés en direct)` },
                { k: 'Sauvegarde Locale', v: 'Persistance native active (réglages & fichiers conservés)' },
              ].map((row) => (
                <div
                  key={row.k}
                  className="p-3 rounded-md border border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45"
                >
                  <div className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-cyan-300/70">
                    {row.k}
                  </div>
                  <div className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5">
                    {row.v}
                  </div>
                </div>
              ))}
            </div>

            {/* Factory Reset Panel */}
            <div className="p-4 rounded-md border border-rose-500/35 bg-rose-500/10 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-slate-900 dark:text-rose-200">
                    Réinitialisation d’usine ({osShortName})
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300/80">
                    Efface la persistance locale et restaure tous les réglages, fenêtres, fichiers VFS et paquets par défaut.
                  </div>
                </div>
              </div>
              {!confirmFactoryReset ? (
                <button
                  onClick={() => setConfirmFactoryReset(true)}
                  className="px-3 py-1.5 rounded-sm bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/40 text-rose-300 font-bold transition-colors"
                >
                  Réinitialiser l’OS
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setConfirmFactoryReset(false);
                      onFactoryReset();
                    }}
                    className="px-3 py-1.5 rounded-sm bg-rose-500 hover:bg-rose-400 text-white font-bold transition-colors"
                  >
                    Confirmer la réinitialisation
                  </button>
                  <button
                    onClick={() => setConfirmFactoryReset(false)}
                    className="px-2.5 py-1.5 rounded-sm bg-slate-700/70 hover:bg-slate-600 text-slate-200 font-semibold"
                  >
                    Annuler
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
