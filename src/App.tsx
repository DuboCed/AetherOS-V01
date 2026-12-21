import React, { useState, useEffect, useRef } from 'react';
import {
  Terminal,
  Folder,
  Package,
  Activity,
  Sliders,
  Cpu,
  FileCode,
  LayoutGrid,
  Maximize2,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  Bluetooth,
  BluetoothOff,
  Headphones,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  Lock,
  Unlock,
  GripVertical,
  Mic,
  MicOff,
  Bell,
} from 'lucide-react';
import {
  AppId,
  AutoUpdateState,
  BtrfsSnapshot,
  DistroConfig,
  ExecutableTargetId,
  HybridPackage,
  OllamaConfig,
  OSNotification,
  OSNotificationCategory,
  OSThemeState,
  PackageFormat,
  SnapSide,
  SystemProcess,
  ThemePresetId,
  UserProfileId,
  VfsNode,
  WindowInstance,
} from './types/os';
import {
  DEFAULT_DISTRO_CONFIG,
  INITIAL_PACKAGES,
  INITIAL_PROCESSES,
  INITIAL_VFS,
  INITIAL_WINDOWS,
  THEME_PRESETS,
  WALLPAPERS,
} from './data/initialOSData';
import { WindowFrame } from './components/WindowFrame';
import { StartLauncherModal } from './components/StartLauncherModal';
import { LockScreenOverlay } from './components/LockScreenOverlay';
import { NotificationCenterDrawer } from './components/NotificationCenterDrawer';
import { TerminalApp } from './components/apps/TerminalApp';
import { FileExplorerApp } from './components/apps/FileExplorerApp';
import { PackageStoreApp } from './components/apps/PackageStoreApp';
import { SystemMonitorApp } from './components/apps/SystemMonitorApp';
import { DistroBuilderApp } from './components/apps/DistroBuilderApp';
import { DesktopStudioApp } from './components/apps/DesktopStudioApp';
import { CodeEditorApp } from './components/apps/CodeEditorApp';
import { HybridAppRunner } from './components/apps/HybridAppRunner';
import { WelcomeHubApp } from './components/apps/WelcomeHubApp';
import { SystemControlCenterApp } from './components/apps/SystemControlCenterApp';
import { BraveBrowserApp } from './components/apps/BraveBrowserApp';
import { OutlookApp } from './components/apps/OutlookApp';
import { CrystalDiskInfoApp } from './components/apps/CrystalDiskInfoApp';
import { HwInfoApp } from './components/apps/HwInfoApp';
import { XboxGamePassApp } from './components/apps/XboxGamePassApp';
import { DeviceManagerApp } from './components/apps/DeviceManagerApp';
import { PerformanceBoosterApp } from './components/apps/PerformanceBoosterApp';
import { UtilitiesHubApp } from './components/apps/UtilitiesHubApp';
import { LyraAssistantApp } from './components/apps/LyraAssistantApp';
import { AppBrandIcon } from './components/BrandIcons';
import { CdTechLogo } from './components/CdTechLogo';
import {
  loadPersistedState,
  resetAllPersistedOSState,
  savePersistedState,
} from './utils/osStorage';
import {
  checkOllamaConnection,
  DEFAULT_OLLAMA_CONFIG,
  sanitizeLocalOllamaEndpoint,
} from './utils/ollamaClient';
import {
  AetherSystemStatus,
  controlRealHardware,
  fetchRealTelemetry,
  isRunningOnAetherOsHost,
  launchNativeAetherApp,
  NativeAetherTarget,
} from './utils/localSystemBridge';

const DEFAULT_THEME_STATE: OSThemeState = {
  themePresetId: 'cyberpunk-2077',
  darkMode: true,
  accentColor: 'cyan',
  wallpaperId: 'cyber-city',
  layoutMode: 'floating',
  windowRadius: 'rounded-md',
  glassOpacity: 'ultra',
  gapSize: 10,
  taskbarAlignment: 'center',
  taskbarPosition: 'bottom',
  taskbarCustomCoords: { x: 80, y: 520 },
  taskbarLocked: false,
  protonBridgeEnabled: true,
  autoTilingKeybinds: true,
};

const DEFAULT_AUTO_UPDATE_STATE: AutoUpdateState = {
  nobaraAutoSecurity: true,
  nobaraChannel: 'security-auto',
  nobaraFrequency: 'daily',
  btrfsSnapshotBeforeUpdate: true,
  nobaraLastSync: 'Nobara 44 · Kernel 6.12.9 · 0 faille CVE',
  nobaraSecurityPatchesApplied: 14,
  lyraAutoUpdate: true,
  lyraFrequency: 'daily',
  lyraModelVersion: 'Lyra-Core v2.6.4',
  lyraLastSync: 'Synchro locale CD-Tech OK',
};

function hydratePersistedWindows(): WindowInstance[] {
  const saved = loadPersistedState<WindowInstance[]>('windows', INITIAL_WINDOWS);
  if (!Array.isArray(saved)) return INITIAL_WINDOWS;
  const byId = new Map(saved.map((w) => [w.id, w]));
  return INITIAL_WINDOWS.map((def) => {
    const match = byId.get(def.id);
    return match ? { ...def, ...match } : def;
  });
}

export default function App() {
  const [windows, setWindows] = useState<WindowInstance[]>(hydratePersistedWindows);
  const [focusedAppId, setFocusedAppId] = useState<AppId>('welcome');
  const [activeWorkspace, setActiveWorkspace] = useState<number>(() =>
    loadPersistedState('activeWorkspace', 1)
  );
  const [startMenuOpen, setStartMenuOpen] = useState<boolean>(false);
  const [quickPanelOpen, setQuickPanelOpen] = useState<boolean>(false);
  const [windowsImported, setWindowsImported] = useState<boolean>(() =>
    loadPersistedState('windowsImported', false)
  );
  const [turboMode, setTurboMode] = useState<boolean>(() =>
    loadPersistedState('turboMode', true)
  );
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(() =>
    loadPersistedState('notificationsEnabled', true)
  );

  // UEFI BGRT Boot Logo Splash Screen (AetherOS propulsé par CD-Tech)
  const [isUefiBooting, setIsUefiBooting] = useState<boolean>(true);
  const [uefiBootStage, setUefiBootStage] = useState<string>(
    'Amorçage UEFI v2.10 SecureBoot · Chargement du noyau Linux 6.12-Zen & Pont Win32...'
  );

  // Wi-Fi 6E/7, Bluetooth 5.4, Brightness (Luminosité DDC/CI) & Audio PipeWire Management
  const [wifiEnabled, setWifiEnabled] = useState<boolean>(() =>
    loadPersistedState('wifiEnabled', true)
  );
  const [activeWifiSsid, setActiveWifiSsid] = useState<string>(() =>
    loadPersistedState('activeWifiSsid', 'Fibre-Aether-5GHz')
  );
  const [showWifiSelector, setShowWifiSelector] = useState<boolean>(false);

  const [bluetoothEnabled, setBluetoothEnabled] = useState<boolean>(() =>
    loadPersistedState('bluetoothEnabled', true)
  );
  const [connectedBtDevices, setConnectedBtDevices] = useState<string[]>(() =>
    loadPersistedState('connectedBtDevices', [
      'Casque Sony WH-1000XM5 (LDAC)',
      'Souris Logitech MX Master 3S',
    ])
  );
  const [showBtSelector, setShowBtSelector] = useState<boolean>(false);

  const [volume, setVolume] = useState<number>(() => loadPersistedState('volume', 78));
  const [isMuted, setIsMuted] = useState<boolean>(() => loadPersistedState('isMuted', false));
  const [audioOutput, setAudioOutput] = useState<string>(() =>
    loadPersistedState('audioOutput', 'Casque Sony WH-1000XM5 (LDAC)')
  );

  const [brightness, setBrightness] = useState<number>(() =>
    loadPersistedState('brightness', 100)
  );
  const [nightLight, setNightLight] = useState<boolean>(() =>
    loadPersistedState('nightLight', false)
  );

  const [activeRuntimeTarget, setActiveRuntimeTarget] = useState<ExecutableTargetId>('pkg-blender');
  const [customBinaryName, setCustomBinaryName] = useState<string | undefined>(undefined);

  const [vfs, setVfs] = useState<VfsNode[]>(() => loadPersistedState('vfs', INITIAL_VFS));
  const [activeEditorFile, setActiveEditorFile] = useState<VfsNode | null>(
    INITIAL_VFS.find((n) => n.id === 'file-welcome') || null
  );
  const [packages, setPackages] = useState<HybridPackage[]>(() =>
    loadPersistedState('packages', INITIAL_PACKAGES)
  );
  const [processes, setProcesses] = useState<SystemProcess[]>(INITIAL_PROCESSES);
  const [distroConfig, setDistroConfig] = useState<DistroConfig>(() =>
    loadPersistedState('distroConfig', DEFAULT_DISTRO_CONFIG)
  );

  const [themeState, setThemeState] = useState<OSThemeState>(() => ({
    ...DEFAULT_THEME_STATE,
    ...loadPersistedState<Partial<OSThemeState>>('themeState', DEFAULT_THEME_STATE),
  }));

  const [autoUpdateState, setAutoUpdateState] = useState<AutoUpdateState>(() => ({
    ...DEFAULT_AUTO_UPDATE_STATE,
    ...loadPersistedState<Partial<AutoUpdateState>>('autoUpdateState', DEFAULT_AUTO_UPDATE_STATE),
  }));
  const [isUpdatingNobara, setIsUpdatingNobara] = useState<boolean>(false);
  const [isUpdatingLyra, setIsUpdatingLyra] = useState<boolean>(false);

  // Local Ollama LLM Bridge State (strictly loopback localhost / 127.0.0.1)
  const [ollamaConfig, setOllamaConfig] = useState<OllamaConfig>(() => ({
    ...DEFAULT_OLLAMA_CONFIG,
    ...loadPersistedState<Partial<OllamaConfig>>('ollamaConfig', DEFAULT_OLLAMA_CONFIG),
  }));
  const [ollamaConnected, setOllamaConnected] = useState<boolean>(false);
  const [ollamaModels, setOllamaModels] = useState<string[]>([]);
  const [ollamaError, setOllamaError] = useState<string | null>(null);
  const [isCheckingOllama, setIsCheckingOllama] = useState<boolean>(false);

  // Persistent Notification Center History
  const [notifications, setNotifications] = useState<OSNotification[]>(() =>
    loadPersistedState<OSNotification[]>('notifications', [
      {
        id: 'notif-init-1',
        message: 'Sécurité Nobara 44 active · 0 vulnérabilité CVE critique détectée.',
        category: 'security',
        timestamp: 'Démarrage',
        read: false,
      },
      {
        id: 'notif-init-2',
        message: 'Lyra IA Locale prête · Pont Ollama local configuré sur 127.0.0.1:11434.',
        category: 'lyra',
        timestamp: 'Démarrage',
        read: false,
      },
    ])
  );
  const [notificationCenterOpen, setNotificationCenterOpen] = useState<boolean>(false);

  // Real Btrfs Snapshot Manager (full OS state backup & rollback, max 8 rolling)
  const [btrfsSnapshots, setBtrfsSnapshots] = useState<BtrfsSnapshot[]>(() =>
    loadPersistedState<BtrfsSnapshot[]>('btrfs_snapshots', [])
  );

  // Lock Screen & User Profile State (unlocked on first boot; SHA-256 PIN optional)
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [activeUser, setActiveUser] = useState<UserProfileId>(() =>
    loadPersistedState<UserProfileId>('activeUser', 'cedric')
  );
  const [sessionPinHash, setSessionPinHash] = useState<string | null>(() =>
    loadPersistedState<string | null>('sessionPinHash', null)
  );

  // Global Wake-Word Voice Listener ("Lyra" / "Dis Lyra" / "Hey Lyra")
  const [lyraWakeWordEnabled, setLyraWakeWordEnabled] = useState<boolean>(false);
  const [lyraWakeArmed, setLyraWakeArmed] = useState<boolean>(false);
  const [lyraWakeStatus, setLyraWakeStatus] = useState<string>('Réveil vocal « Lyra » prêt');
  const [lyraVoiceBanner, setLyraVoiceBanner] = useState<string | null>(null);
  const [pendingLyraVoiceCmd, setPendingLyraVoiceCmd] = useState<{
    id: number;
    text: string;
  } | null>(null);
  const lyraArmedRef = useRef<boolean>(false);
  const lyraArmTimeoutRef = useRef<number | null>(null);

  const [isDraggingTaskbar, setIsDraggingTaskbar] = useState<boolean>(false);
  const taskbarDragOffset = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const taskbarRef = useRef<HTMLElement | null>(null);

  const [desktopContextMenu, setDesktopContextMenu] = useState<{
    x: number;
    y: number;
    shortcut?: { id: AppId; label: string; badge: string };
  } | null>(null);

  const [realTelemetry, setRealTelemetry] = useState<AetherSystemStatus | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [clockText, setClockText] = useState<string>('10:42');

  const osShortName = distroConfig.distroName.split(' ')[0] || 'AetherOS';
  const isMacCyber = themeState.themePresetId === 'macos-cyber-glass';
  const unreadNotificationCount = notifications.filter((n) => !n.read).length;
  const liveRamMb = realTelemetry
    ? realTelemetry.ramUsedMb
    : Math.max(
        320,
        processes.reduce((acc, p) => acc + p.memoryMb, 0) - (turboMode ? 110 : 0)
      );

  useEffect(() => {
    if (!isRunningOnAetherOsHost()) return;
    let active = true;
    const poll = async () => {
      const tel = await fetchRealTelemetry();
      if (!active || !tel) return;
      setRealTelemetry(tel);
    };
    void poll();
    const timer = window.setInterval(() => void poll(), 4000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  // Persist core OS state natively in localStorage
  useEffect(() => {
    savePersistedState('windows', windows);
  }, [windows]);

  useEffect(() => {
    savePersistedState('themeState', themeState);
  }, [themeState]);

  useEffect(() => {
    savePersistedState('distroConfig', distroConfig);
    document.title = `${distroConfig.distroName} — CD-Tech`;
  }, [distroConfig]);

  useEffect(() => {
    savePersistedState('vfs', vfs);
  }, [vfs]);

  useEffect(() => {
    savePersistedState('packages', packages);
  }, [packages]);

  useEffect(() => {
    savePersistedState('autoUpdateState', autoUpdateState);
  }, [autoUpdateState]);

  useEffect(() => {
    savePersistedState('ollamaConfig', ollamaConfig);
  }, [ollamaConfig]);

  useEffect(() => {
    savePersistedState('notifications', notifications.slice(0, 40));
  }, [notifications]);

  useEffect(() => {
    savePersistedState('btrfs_snapshots', btrfsSnapshots.slice(0, 8));
  }, [btrfsSnapshots]);

  useEffect(() => {
    savePersistedState('activeUser', activeUser);
    savePersistedState('sessionPinHash', sessionPinHash);
  }, [activeUser, sessionPinHash]);

  useEffect(() => {
    savePersistedState('wifiEnabled', wifiEnabled);
    savePersistedState('activeWifiSsid', activeWifiSsid);
    savePersistedState('bluetoothEnabled', bluetoothEnabled);
    savePersistedState('connectedBtDevices', connectedBtDevices);
    savePersistedState('volume', volume);
    savePersistedState('isMuted', isMuted);
    savePersistedState('audioOutput', audioOutput);
    savePersistedState('brightness', brightness);
    savePersistedState('nightLight', nightLight);
    savePersistedState('activeWorkspace', activeWorkspace);
    savePersistedState('windowsImported', windowsImported);
    savePersistedState('turboMode', turboMode);
    savePersistedState('notificationsEnabled', notificationsEnabled);
  }, [
    wifiEnabled,
    activeWifiSsid,
    bluetoothEnabled,
    connectedBtDevices,
    volume,
    isMuted,
    audioOutput,
    brightness,
    nightLight,
    activeWorkspace,
    windowsImported,
    turboMode,
    notificationsEnabled,
  ]);

  // UEFI Boot Logo Splash sequence
  const triggerUefiReboot = () => {
    setIsUefiBooting(true);
    setUefiBootStage('UEFI v2.10 SecureBoot Vérifié · Initialisation BGRT & Sous-volumes Btrfs...');
    setTimeout(() => {
      setUefiBootStage('Chargement Noyau Linux 6.12-Zen + Sous-Système Windows Proton 9.2 (DX12)...');
    }, 900);
    setTimeout(() => {
      setUefiBootStage('Activation Wi-Fi 6E, Bluetooth 5.4 (BlueZ) & Audio PipeWire 24-bit...');
    }, 1700);
    setTimeout(() => {
      setIsUefiBooting(false);
    }, 2600);
  };

  useEffect(() => {
    const t1 = setTimeout(() => {
      setUefiBootStage('Activation Wi-Fi 6E, Bluetooth 5.4 (BlueZ) & Audio PipeWire 24-bit...');
    }, 1000);
    const t2 = setTimeout(() => {
      setIsUefiBooting(false);
    }, 2200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  // Automatic background security (Nobara) & Lyra AI verification at startup
  useEffect(() => {
    if (isUefiBooting) return;
    const autoTimer = setTimeout(() => {
      const stamp = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
      setAutoUpdateState((prev) => ({
        ...prev,
        nobaraLastSync: prev.nobaraAutoSecurity
          ? `Vérifié auto à ${stamp} · Nobara 44 · 0 CVE`
          : prev.nobaraLastSync,
        lyraLastSync: prev.lyraAutoUpdate
          ? `Auto-synchro CD-Tech à ${stamp}`
          : prev.lyraLastSync,
      }));
    }, 3500);
    return () => clearTimeout(autoTimer);
  }, [isUefiBooting]);

  const handleUpdateAutoUpdate = (partial: Partial<AutoUpdateState>) => {
    setAutoUpdateState((prev) => ({ ...prev, ...partial }));
    triggerToast('Politique de mises à jour automatiques enregistrée.');
  };

  // Real Btrfs Snapshot Create / Restore / Delete (persisted live state rollback)
  const createBtrfsSnapshot = (
    customLabel?: string,
    reason: 'manual' | 'nobara-auto' | 'lyra' = 'manual'
  ) => {
    const now = new Date();
    const stamp = now.toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const seq = Math.floor(100 + Math.random() * 899);
    const snap: BtrfsSnapshot = {
      id: `snap-${Date.now()}`,
      name: customLabel?.trim() || `@aether-${reason}-${seq}`,
      createdAt: stamp,
      reason,
      sizeLabel: `${Math.max(12, vfs.length * 2 + packages.length)} Ko (CoW)`,
      state: {
        themeState: JSON.parse(JSON.stringify(themeState)),
        distroConfig: JSON.parse(JSON.stringify(distroConfig)),
        vfs: JSON.parse(JSON.stringify(vfs)),
        packages: JSON.parse(JSON.stringify(packages)),
        autoUpdateState: JSON.parse(JSON.stringify(autoUpdateState)),
        activeWorkspace,
        turboMode,
        wifiEnabled,
        bluetoothEnabled,
        volume,
        brightness,
        nightLight,
      },
    };
    setBtrfsSnapshots((prev) => [snap, ...prev].slice(0, 8));
    triggerToast(`Snapshot Btrfs « ${snap.name} » enregistré en 0,2 s.`);
  };

  const restoreBtrfsSnapshot = (snapshotId: string): boolean => {
    const target = btrfsSnapshots.find((s) => s.id === snapshotId);
    if (!target) return false;
    setThemeState(target.state.themeState);
    setDistroConfig(target.state.distroConfig);
    setVfs(target.state.vfs);
    setPackages(target.state.packages);
    setAutoUpdateState(target.state.autoUpdateState);
    setActiveWorkspace(target.state.activeWorkspace);
    setTurboMode(target.state.turboMode);
    setWifiEnabled(target.state.wifiEnabled);
    setBluetoothEnabled(target.state.bluetoothEnabled);
    setVolume(target.state.volume);
    setBrightness(target.state.brightness);
    setNightLight(target.state.nightLight);
    triggerToast(`Rollback Btrfs terminé en 0,2 s : système restauré vers « ${target.name} ».`, true);
    return true;
  };

  const restoreLatestBtrfsSnapshot = (): boolean => {
    const latest = btrfsSnapshots[0];
    if (!latest) return false;
    return restoreBtrfsSnapshot(latest.id);
  };

  const deleteBtrfsSnapshot = (snapshotId: string) => {
    setBtrfsSnapshots((prev) => prev.filter((s) => s.id !== snapshotId));
    triggerToast('Snapshot Btrfs supprimé.');
  };

  // Ollama Local Connection Tester & Config Updater
  const handleUpdateOllamaConfig = (partial: Partial<OllamaConfig>) => {
    setOllamaConfig((prev) => {
      const next = { ...prev, ...partial };
      if (partial.endpoint) {
        const safe = sanitizeLocalOllamaEndpoint(partial.endpoint);
        if (safe) next.endpoint = safe;
      }
      return next;
    });
  };

  const testOllamaConnection = async (
    overrideEndpoint?: string,
    silent = false
  ): Promise<boolean> => {
    setIsCheckingOllama(true);
    const targetEndpoint = overrideEndpoint || ollamaConfig.endpoint;
    const result = await checkOllamaConnection(targetEndpoint);
    setIsCheckingOllama(false);

    if (result.ok) {
      setOllamaConnected(true);
      setOllamaModels(result.models);
      setOllamaError(null);
      if (result.models.length > 0 && !result.models.includes(ollamaConfig.model)) {
        setOllamaConfig((prev) => ({ ...prev, endpoint: result.endpoint, model: result.models[0] }));
      }
      if (!silent) {
        triggerToast(
          `Ollama connecté (${result.endpoint}) : ${result.models.length} modèle(s) local(aux) prêt(s).`
        );
      }
      return true;
    }

    setOllamaConnected(false);
    setOllamaModels([]);
    setOllamaError(result.error || 'Ollama local indisponible.');
    if (!silent) {
      triggerToast(result.error || 'Ollama local injoignable sur 127.0.0.1:11434.');
    }
    return false;
  };

  // Non-blocking Ollama discovery probe after boot
  useEffect(() => {
    if (isUefiBooting || !ollamaConfig.enabled) return;
    const probeTimer = window.setTimeout(() => {
      void testOllamaConnection(ollamaConfig.endpoint, true);
    }, 1800);
    return () => window.clearTimeout(probeTimer);
  }, [isUefiBooting]);

  const runNobaraSecurityUpdate = () => {
    if (isUpdatingNobara) return;
    setIsUpdatingNobara(true);
    if (autoUpdateState.btrfsSnapshotBeforeUpdate) {
      createBtrfsSnapshot('Pré-MàJ Nobara Auto', 'nobara-auto');
    }
    triggerToast('Nobara Auto-Security : vérification nobara-sync / dnf5 en cours...');
    setTimeout(() => {
      const stamp = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
      setAutoUpdateState((prev) => ({
        ...prev,
        nobaraSecurityPatchesApplied: prev.nobaraSecurityPatchesApplied + 1,
        nobaraLastSync: `À jour (${stamp}) · Nobara 44 Sécurité + Kernel OK`,
      }));
      setIsUpdatingNobara(false);
      triggerToast('Sécurité Nobara à jour : correctifs CVE appliqués avec snapshot Btrfs.');
    }, 1100);
  };

  const runLyraNeuralUpdate = () => {
    if (isUpdatingLyra) return;
    setIsUpdatingLyra(true);
    triggerToast('Lyra IA Locale : vérification du pack neural signé CD-Tech...');
    setTimeout(() => {
      const stamp = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
      setAutoUpdateState((prev) => {
        const match = prev.lyraModelVersion.match(/v(\d+)\.(\d+)\.(\d+)/);
        const nextVer = match
          ? `Lyra-Core v${match[1]}.${match[2]}.${Number(match[3]) + 1}`
          : 'Lyra-Core v2.6.5';
        return {
          ...prev,
          lyraModelVersion: nextVer,
          lyraLastSync: `MàJ locale (${stamp}) · Signée CD-Tech`,
        };
      });
      setIsUpdatingLyra(false);
      triggerToast('Lyra IA Locale mise à jour : compétences système & définitions CVE actualisées.');
    }, 950);
  };

  const applyThemePresetById = (presetId: ThemePresetId) => {
    const found = THEME_PRESETS.find((t) => t.id === presetId);
    if (!found) return;
    setThemeState((prev) => ({
      ...prev,
      themePresetId: found.id,
      darkMode: found.darkMode,
      accentColor: found.accentColor,
      wallpaperId: found.wallpaperId,
      taskbarAlignment: found.taskbarAlignment,
      layoutMode: found.layoutMode,
      windowRadius: found.windowRadius,
      glassOpacity: found.glassOpacity,
    }));
    triggerToast(`Thème appliqué : ${found.name}`);
  };

  // Subtle Web Audio API feedback chime when testing volume
  const playVolumeChime = (targetVol: number) => {
    if (isMuted || targetVol <= 0) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(528, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.09);
      gain.gain.setValueAtTime(Math.min(0.18, (targetVol / 100) * 0.18), ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.11);
    } catch {
      // ignore if audio context blocked
    }
  };

  // Futuristic 3-tone chime when the user says "Lyra"
  const playLyraWakeChime = () => {
    if (isMuted) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const notes = [659.25, 880, 1174.66];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        const start = ctx.currentTime + idx * 0.065;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.08, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.16);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.16);
      });
    } catch {
      // ignore audio context block
    }
  };

  const speakShortLyraCue = (phrase: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(phrase);
      u.lang = 'fr-FR';
      u.rate = 1.08;
      u.pitch = 1.1;
      window.speechSynthesis.speak(u);
    } catch {
      // ignore speech synthesis errors
    }
  };

  const armLyraVoiceWindow = (bannerText: string) => {
    lyraArmedRef.current = true;
    setLyraWakeArmed(true);
    setLyraVoiceBanner(bannerText);
    if (lyraArmTimeoutRef.current) window.clearTimeout(lyraArmTimeoutRef.current);
    lyraArmTimeoutRef.current = window.setTimeout(() => {
      lyraArmedRef.current = false;
      setLyraWakeArmed(false);
      setLyraVoiceBanner(null);
    }, 9000);
  };

  const toggleLyraWakeWord = () => {
    const w = window as unknown as {
      SpeechRecognition?: unknown;
      webkitSpeechRecognition?: unknown;
    };
    if (!w.SpeechRecognition && !w.webkitSpeechRecognition) {
      setLyraWakeStatus('Micro vocal non supporté par ce navigateur');
      triggerToast('La reconnaissance vocale continue nécessite Chrome, Edge ou Brave.');
      return;
    }
    setLyraWakeWordEnabled((prev) => {
      const next = !prev;
      if (next) {
        setLyraWakeStatus('Écoute active : dites « Lyra »');
        triggerToast('Écoute vocale activée : dites « Lyra » suivi de votre commande !');
      } else {
        lyraArmedRef.current = false;
        setLyraWakeArmed(false);
        setLyraVoiceBanner(null);
        setLyraWakeStatus('Réveil vocal « Lyra » désactivé');
        triggerToast('Écoute vocale « Lyra » désactivée.');
      }
      return next;
    });
  };

  // Continuous System-Wide Wake-Word Engine ("Lyra" / "Dis Lyra" / "Hey Lyra")
  useEffect(() => {
    if (!lyraWakeWordEnabled || isLocked || typeof window === 'undefined') return;

    type SpeechRecEvent = {
      resultIndex: number;
      results: {
        length: number;
        [index: number]: {
          isFinal: boolean;
          0: { transcript: string };
        };
      };
    };
    type SpeechRecInstance = {
      lang: string;
      continuous: boolean;
      interimResults: boolean;
      onresult: ((ev: SpeechRecEvent) => void) | null;
      onerror: ((ev: { error?: string }) => void) | null;
      onend: (() => void) | null;
      start: () => void;
      stop: () => void;
    };
    type SpeechRecCtor = new () => SpeechRecInstance;

    const w = window as unknown as {
      SpeechRecognition?: SpeechRecCtor;
      webkitSpeechRecognition?: SpeechRecCtor;
    };
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Rec) return;

    let stopped = false;
    let restartTimer: number | null = null;
    let rec: SpeechRecInstance | null = null;

    const WAKE_REGEX =
      /(?:^|\b)(?:hey\s+|dis\s+|ok\s+|salut\s+|bonjour\s+)?(?:lyra|lira|leira|lyrah|lirah)\b[,:;.!?\s-]*/i;

    const startListener = () => {
      if (stopped) return;
      try {
        rec = new Rec();
        rec.lang = 'fr-FR';
        rec.continuous = true;
        rec.interimResults = true;

        rec.onresult = (ev) => {
          for (let i = ev.resultIndex; i < ev.results.length; i++) {
            const res = ev.results[i];
            const transcript = (res?.[0]?.transcript || '').trim();
            if (!transcript) continue;

            if (!res.isFinal) {
              // Fast visual feedback on interim wake-word detection
              if (WAKE_REGEX.test(transcript) && !lyraArmedRef.current) {
                setLyraVoiceBanner(`Lyra détectée : « ${transcript} »...`);
              }
              continue;
            }

            const wakeMatch = transcript.match(WAKE_REGEX);
            if (wakeMatch) {
              const idx = (wakeMatch.index || 0) + wakeMatch[0].length;
              const trailingCmd = transcript.slice(idx).trim();
              playLyraWakeChime();
              openOrToggleApp('lyra', true);

              if (trailingCmd.length >= 2) {
                lyraArmedRef.current = false;
                setLyraWakeArmed(false);
                if (lyraArmTimeoutRef.current) window.clearTimeout(lyraArmTimeoutRef.current);
                setLyraVoiceBanner(`Commande vocale : « ${trailingCmd} »`);
                setPendingLyraVoiceCmd({ id: Date.now(), text: trailingCmd });
                window.setTimeout(() => setLyraVoiceBanner(null), 3200);
              } else {
                armLyraVoiceWindow('Oui, je vous écoute — dites votre commande...');
                speakShortLyraCue('Oui, je vous écoute.');
              }
            } else if (lyraArmedRef.current) {
              lyraArmedRef.current = false;
              setLyraWakeArmed(false);
              if (lyraArmTimeoutRef.current) window.clearTimeout(lyraArmTimeoutRef.current);
              openOrToggleApp('lyra', true);
              setLyraVoiceBanner(`Commande vocale : « ${transcript} »`);
              setPendingLyraVoiceCmd({ id: Date.now(), text: transcript });
              window.setTimeout(() => setLyraVoiceBanner(null), 3200);
            }
          }
        };

        rec.onerror = (ev) => {
          if (ev?.error === 'not-allowed' || ev?.error === 'service-not-allowed') {
            stopped = true;
            setLyraWakeWordEnabled(false);
            setLyraWakeStatus('Accès microphone refusé par le navigateur');
            triggerToast('Autorisez le microphone dans le navigateur pour le réveil vocal « Lyra ».', true);
          }
        };

        rec.onend = () => {
          if (!stopped) {
            restartTimer = window.setTimeout(startListener, 350);
          }
        };

        rec.start();
        setLyraWakeStatus('Écoute active : dites « Lyra »');
      } catch {
        if (!stopped) {
          restartTimer = window.setTimeout(startListener, 1200);
        }
      }
    };

    startListener();

    return () => {
      stopped = true;
      if (restartTimer) window.clearTimeout(restartTimer);
      if (lyraArmTimeoutRef.current) window.clearTimeout(lyraArmTimeoutRef.current);
      try {
        rec?.stop();
      } catch {
        // ignore stop errors
      }
    };
  }, [lyraWakeWordEnabled, isLocked]);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (themeState.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [themeState.darkMode]);

  // Live clock
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClockText(
        now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 15000);
    return () => clearInterval(timer);
  }, []);

  // Global Native OS Keyboard Shortcuts (Ctrl+Shift+Esc -> Task Manager, Ctrl+K -> Start, Alt+Tab -> Cycle, Alt+1/2/3 -> Workspaces)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isLocked) return;
      if (e.ctrlKey && e.shiftKey && e.key === 'Escape') {
        e.preventDefault();
        openOrToggleApp('monitor', true);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setStartMenuOpen((v) => !v);
      } else if (e.altKey && e.key === 'Tab') {
        e.preventDefault();
        const openWins = windows.filter(
          (w) => w.isOpen && !w.isMinimized && w.workspace === activeWorkspace
        );
        if (openWins.length > 1) {
          const curIdx = openWins.findIndex((w) => w.id === focusedAppId);
          const nextWin = openWins[(curIdx + 1) % openWins.length];
          if (nextWin) {
            focusWindow(nextWin.id);
            triggerToast(`Fenêtre active : ${nextWin.title}`);
          }
        }
      } else if (e.altKey && e.shiftKey && e.key.toLowerCase() === 'l') {
        e.preventDefault();
        setStartMenuOpen(false);
        setQuickPanelOpen(false);
        setNotificationCenterOpen(false);
        setIsLocked(true);
      } else if (e.altKey && e.key.toLowerCase() === 'l') {
        e.preventDefault();
        openOrToggleApp('lyra', false);
      } else if (e.altKey && ['1', '2', '3'].includes(e.key)) {
        e.preventDefault();
        const ws = Number(e.key);
        setActiveWorkspace(ws);
        triggerToast(`Bureau Virtuel ${ws}`);
      } else if (e.key === 'Escape') {
        setStartMenuOpen(false);
        setQuickPanelOpen(false);
        setNotificationCenterOpen(false);
        setDesktopContextMenu(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeWorkspace, focusedAppId, windows, notificationsEnabled, isLocked]);

  const categorizeNotification = (msg: string): OSNotificationCategory => {
    const low = msg.toLowerCase();
    if (/(btrfs|snapshot|rollback)/.test(low)) return 'btrfs';
    if (/(lyra|ollama|vocal|micro)/.test(low)) return 'lyra';
    if (/(nobara|cve|sécurité|securite|pin|verrouill|defender)/.test(low)) return 'security';
    return 'system';
  };

  const triggerToast = (msg: string, force = false) => {
    const time = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    setNotifications((prev) => [
      {
        id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        message: msg,
        category: categorizeNotification(msg),
        timestamp: time,
        read: false,
      },
      ...prev,
    ].slice(0, 40));

    if (!notificationsEnabled && !force) return;
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3600);
  };

  const handleFactoryReset = () => {
    resetAllPersistedOSState();
    setWindows(INITIAL_WINDOWS);
    setThemeState(DEFAULT_THEME_STATE);
    setDistroConfig(DEFAULT_DISTRO_CONFIG);
    setVfs(INITIAL_VFS);
    setPackages(INITIAL_PACKAGES);
    setProcesses(INITIAL_PROCESSES);
    setWifiEnabled(true);
    setActiveWifiSsid('Fibre-Aether-5GHz');
    setBluetoothEnabled(true);
    setConnectedBtDevices(['Casque Sony WH-1000XM5 (LDAC)', 'Souris Logitech MX Master 3S']);
    setVolume(78);
    setIsMuted(false);
    setAudioOutput('Casque Sony WH-1000XM5 (LDAC)');
    setBrightness(100);
    setNightLight(false);
    setActiveWorkspace(1);
    setWindowsImported(false);
    setTurboMode(true);
    setNotificationsEnabled(true);
    setAutoUpdateState(DEFAULT_AUTO_UPDATE_STATE);
    setOllamaConfig(DEFAULT_OLLAMA_CONFIG);
    setBtrfsSnapshots([]);
    setActiveUser('cedric');
    setSessionPinHash(null);
    setIsLocked(false);
    setNotifications([]);
    triggerToast('Système réinitialisé aux paramètres d’usine.', true);
  };

  const focusWindow = (id: AppId) => {
    setFocusedAppId(id);
    setWindows((prev) => {
      const maxZ = prev.reduce((m, w) => Math.max(m, w.zIndex), 10);
      return prev.map((w) => (w.id === id ? { ...w, zIndex: maxZ + 1 } : w));
    });
  };

  const openOrToggleApp = (id: AppId, forceOpen = false) => {
    const nativeTargetMap: Partial<Record<AppId, NativeAetherTarget>> = {
      terminal: 'terminal',
      files: 'files',
      brave: 'brave',
      control: 'settings',
    };
    const nativeTarget = nativeTargetMap[id];
    const currentWin = windows.find((w) => w.id === id);
    if (nativeTarget && (forceOpen || !currentWin?.isOpen)) {
      void launchNativeAetherApp(nativeTarget);
    }

    setWindows((prev) => {
      const maxZ = prev.reduce((m, w) => Math.max(m, w.zIndex), 10);
      return prev.map((w) => {
        if (w.id !== id) return w;
        if (forceOpen) {
          return {
            ...w,
            isOpen: true,
            isMinimized: false,
            workspace: activeWorkspace,
            zIndex: maxZ + 1,
          };
        }
        if (!w.isOpen) {
          return {
            ...w,
            isOpen: true,
            isMinimized: false,
            workspace: activeWorkspace,
            zIndex: maxZ + 1,
          };
        }
        if (w.isMinimized) {
          return { ...w, isMinimized: false, zIndex: maxZ + 1 };
        }
        if (focusedAppId === id) {
          return { ...w, isMinimized: true };
        }
        return { ...w, zIndex: maxZ + 1 };
      });
    });
    setFocusedAppId(id);
  };

  const closeWindow = (id: AppId) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, isOpen: false, isMinimized: false, snap: 'none' } : w))
    );
  };

  const closeAllApps = (exceptId?: AppId) => {
    setWindows((prev) =>
      prev.map((w) =>
        w.id === exceptId ? w : { ...w, isOpen: false, isMinimized: false, snap: 'none' }
      )
    );
  };

  const minimizeWindow = (id: AppId) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, isMinimized: true } : w))
    );
  };

  const snapWindow = (id: AppId, snap: SnapSide) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, snap } : w))
    );
  };

  const moveWindow = (id: AppId, x: number, y: number) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, x, y } : w))
    );
  };

  const resizeWindow = (id: AppId, width: number, height: number, x: number, y: number) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, width, height, x, y } : w))
    );
  };

  // Virtual Filesystem Handlers (with strict path confinement inside target VFS folder)
  const handleCreateFile = (name: string, parentLinuxPath: string, content: string) => {
    const rawTrimmed = name.trim();
    const safeFileName = rawTrimmed.replace(/(\.\.|\/|\\)/g, '_').replace(/^_+/, '') || 'fichier.txt';
    const ext = safeFileName.includes('.') ? safeFileName.split('.').pop() : 'txt';
    const allowedParent = parentLinuxPath.startsWith('/home/cedric')
      ? parentLinuxPath.replace(/\.\./g, '')
      : '/home/cedric';
    const linuxPath = `${allowedParent}/${safeFileName}`;
    const winBase =
      allowedParent === '/home/cedric'
        ? 'C:\\Users\\cedric'
        : `C:\\Users\\cedric\\${allowedParent.replace('/home/cedric/', '').replace(/\//g, '\\')}`;
    const newNode: VfsNode = {
      id: `file-${Date.now()}`,
      name: safeFileName,
      type: 'file',
      extension: ext,
      linuxPath,
      winPath: `${winBase}\\${safeFileName}`,
      parentLinuxPath: allowedParent,
      size: `${Math.max(1, Math.round(content.length / 120))} Ko`,
      modified: 'À l’instant',
      permissions: ext === 'sh' || ext === 'exe' ? '-rwxr-xr-x' : '-rw-r--r--',
      subsystem: ext === 'exe' ? 'NT-Bridge' : 'Shared',
      content,
    };
    setVfs((prev) => [...prev, newNode]);
    triggerToast(`Fichier synchronisé : ${linuxPath} (${newNode.winPath})`);
  };

  const handleDeleteFile = (fileId: string) => {
    setVfs((prev) => prev.filter((node) => node.id !== fileId || node.type === 'folder'));
  };

  const handleSaveFile = (fileId: string, newContent: string) => {
    setVfs((prev) =>
      prev.map((node) =>
        node.id === fileId
          ? { ...node, content: newContent, modified: 'Modifié à l’instant' }
          : node
      )
    );
    triggerToast('Modifications enregistrées sur la partition Btrfs/NTFS.');
  };

  const handleOpenFileInEditor = (file: VfsNode) => {
    setActiveEditorFile(file);
    openOrToggleApp('editor', true);
  };

  // Package Store Handlers
  const handleTogglePackage = (idOrCli: string): boolean => {
    let found = false;
    setPackages((prev) =>
      prev.map((pkg) => {
        if (
          pkg.id.toLowerCase() === idOrCli.toLowerCase() ||
          pkg.cliName.toLowerCase() === idOrCli.toLowerCase() ||
          pkg.name.toLowerCase().includes(idOrCli.toLowerCase())
        ) {
          found = true;
          const nextState = !pkg.installed;
          triggerToast(
            nextState
              ? `Paquet hybride installé : ${pkg.name}`
              : `Paquet désinstallé : ${pkg.name}`
          );
          return { ...pkg, installed: nextState };
        }
        return pkg;
      })
    );
    return found;
  };

  // Universal Custom File Installer (.exe, .msi, .msix, .deb, .rpm, .flatpak, .AppImage)
  const handleInstallCustomFile = (fileName: string, format: PackageFormat) => {
    const clean = fileName.trim();
    const baseTitle = clean.replace(/\.(exe|msi|msix|appx|deb|rpm|flatpak|appimage|elf)$/i, '');
    const cliSlug = baseTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const isWin =
      format.includes('Win32') ||
      format.includes('Microsoft Store') ||
      clean.toLowerCase().endsWith('.exe') ||
      clean.toLowerCase().endsWith('.msi');

    const newPkg: HybridPackage = {
      id: `pkg-custom-${Date.now()}`,
      name: `${baseTitle} (${clean})`,
      publisher: isWin ? 'Installateur Windows Win32/MSIX' : 'Paquet Linux Natif / Sandbox',
      cliName: cliSlug,
      version: '1.0.0-custom',
      category: isWin ? 'Jeux & DirectX 12' : 'Utilitaires & Sécurité',
      ecosystem: format,
      size: '124 Mo',
      rating: '5.0 ★',
      downloads: 'Local',
      installed: true,
      description: `Installé via l’Installateur Universel AetherOS à partir du fichier « ${clean} ». Intégré au système de fichiers et prêt à être exécuté.`,
      commandHint: isWin ? `winget install ${cliSlug}` : `apt install ${cliSlug}`,
    };

    setPackages((prev) => [newPkg, ...prev]);
    handleCreateFile(
      clean,
      '/home/cedric/Téléchargements',
      `[Binaire Installé via Aether Universal Installer]\nFichier : ${clean}\nFormat : ${format}\nStatut : Prêt pour exécution directe.`
    );
    triggerToast(`« ${clean} » (${format}) enregistré dans Téléchargements et installé !`);
  };

  // Launch Linux ELF or Win32 .exe via Hybrid Runtime Window
  const handleLaunchExe = (exeName: string) => {
    const lower = exeName.toLowerCase();
    const isWin = lower.endsWith('.exe');

    let mappedTarget: ExecutableTargetId = 'custom-bin';
    if (lower.includes('blender')) mappedTarget = 'pkg-blender';
    else if (lower.includes('steam') || lower.includes('cyber')) mappedTarget = 'pkg-steam-proton';
    else if (lower.includes('affinity')) mappedTarget = 'pkg-affinity';
    else if (lower.includes('docker') || lower.includes('podman')) mappedTarget = 'pkg-docker';
    else if (lower.includes('office')) mappedTarget = 'pkg-office';
    else if (lower.includes('studiorender') || lower.includes('dx12')) mappedTarget = 'pkg-cyber-dx12';

    setActiveRuntimeTarget(mappedTarget);
    setCustomBinaryName(exeName);

    const existing = processes.find((p) =>
      p.name.toLowerCase().includes(exeName.toLowerCase())
    );
    if (!existing) {
      const newProc: SystemProcess = {
        pid: Math.floor(2100 + Math.random() * 6000),
        name: isWin ? `${exeName} (DirectX 12 -> Vulkan)` : `${exeName} (Linux ELF Wayland)`,
        subsystem: isWin ? 'Win32 Proton' : 'Linux Kernel',
        user: 'cedric',
        cpu: isWin ? 3.4 : 2.1,
        memoryMb: isWin ? 285 : 190,
        status: 'Actif',
      };
      setProcesses((prev) => [newProc, ...prev]);
    }

    openOrToggleApp('runtime', true);
    triggerToast(
      isWin
        ? `Exécution Win32 (.exe) : ${exeName} lancé via Proton-GE Vulkan Bridge.`
        : `Exécution Linux (ELF) : ${exeName} lancé nativement sur Wayland.`
    );
  };

  const handleLaunchPackage = (pkg: HybridPackage) => {
    setActiveRuntimeTarget(pkg.id as ExecutableTargetId);
    setCustomBinaryName(undefined);

    const isWin = pkg.ecosystem.includes('Win32');
    const existing = processes.find((p) =>
      p.name.toLowerCase().includes(pkg.cliName.toLowerCase())
    );
    if (!existing) {
      const newProc: SystemProcess = {
        pid: Math.floor(2100 + Math.random() * 6000),
        name: `${pkg.cliName} (${isWin ? 'Win32 .exe Bridge' : 'Linux ELF Native'})`,
        subsystem: isWin ? 'Win32 Proton' : 'Linux Kernel',
        user: 'cedric',
        cpu: 2.8,
        memoryMb: 240,
        status: 'Actif',
      };
      setProcesses((prev) => [newProc, ...prev]);
    }

    openOrToggleApp('runtime', true);
    triggerToast(`Application lancée : ${pkg.name}`);
  };

  // Apply Distro Builder Presets
  const handleApplyPreset = (preset: 'gaming' | 'developer' | 'enterprise') => {
    if (preset === 'gaming') {
      setDistroConfig({
        distroName: 'AetherOS 24.11 Gaming & DirectX Edition',
        kernelFlavor: 'Linux 6.13 Surface & Gaming Hybrid',
        shellType: 'Zsh + PowerShell Core Unified',
        winSubsystem: 'Proton-GE 9.2 + DXVK / VKD3D',
        packageManager: 'aether-pkg (APT + Winget + Flatpak)',
        desktopShell: 'Aether Fluent (Barre centrée + Tiling Hyprland)',
        filesystemType: 'Btrfs (Snapshots Instantanés + Pont NTFS)',
        telemetryPolicy: 'Zéro Télémétrie (100% Local)',
      });
      triggerToast('Profil Gaming & DirectX 12 Ultimate appliqué.');
    } else if (preset === 'developer') {
      setDistroConfig({
        distroName: 'AetherOS 24.11 Dev & Tiling Workstation',
        kernelFlavor: 'Linux 6.12 LTS Zen (Faible Latence)',
        shellType: 'Nushell Structured Bridge',
        winSubsystem: 'Win32 Native Container (Sans VM)',
        packageManager: 'pacman + AUR + Winget',
        desktopShell: 'Aether Fluent (Barre centrée + Tiling Hyprland)',
        filesystemType: 'ZFS (Compression & RAID)',
        telemetryPolicy: 'Zéro Télémétrie (100% Local)',
      });
      setThemeState((prev) => ({ ...prev, layoutMode: 'tiling' }));
      triggerToast('Profil Développeur Full-Stack + Pavage Auto-Tiling activé.');
    } else {
      setDistroConfig({
        distroName: 'AetherOS 24.11 Studio & Enterprise Pro',
        kernelFlavor: 'Linux 6.12 Hardened (Sécurité Maximale)',
        shellType: 'Zsh + PowerShell Core Unified',
        winSubsystem: 'Win32 Native Container (Sans VM)',
        packageManager: 'aether-pkg (APT + Winget + Flatpak)',
        desktopShell: 'Classique Windows Pro (Menu Démarrer Gauche)',
        filesystemType: 'Btrfs (Snapshots Instantanés + Pont NTFS)',
        telemetryPolicy: 'Zéro Télémétrie (100% Local)',
      });
      setThemeState((prev) => ({ ...prev, taskbarAlignment: 'left' }));
      triggerToast('Profil Station Pro Créative appliqué.');
    }
  };

  const handleImportWindowsData = () => {
    if (!windowsImported) {
      setWindowsImported(true);
      handleCreateFile(
        'Migration-Windows11-Rapport.md',
        '/home/cedric',
        `# Rapport d'Importation Windows 11 -> AetherOS\n- Bibliothèque Steam & DirectX 12 liée à Proton-GE 9.20 (0 Go retéléchargé)\n- Documents & Bureau C:\\Users\\cedric montés dans /home/cedric\n- 3,2 Go de mémoire vive libérés au démarrage\n`
      );
    }
    openOrToggleApp('files', true);
    triggerToast('Importation Windows terminée : vos jeux .exe et documents C:\\ sont prêts !');
  };

  // Filter active windows in current workspace
  const activeVisibleWindows = windows.filter(
    (w) => w.isOpen && !w.isMinimized && w.workspace === activeWorkspace
  );

  // Calculate Hyprland dynamic tiling geometries when layoutMode === 'tiling'
  const computeTiledGeometry = (index: number, total: number) => {
    const pad = 10;
    const topOffset = 52;
    const bottomReserved = 116; // top + bottom taskbar

    if (total === 1) {
      return {
        left: `${pad}px`,
        top: `${topOffset}px`,
        width: `calc(100vw - ${pad * 2}px)`,
        height: `calc(100vh - ${bottomReserved}px)`,
      };
    }
    if (total === 2) {
      if (index === 0) {
        return {
          left: `${pad}px`,
          top: `${topOffset}px`,
          width: `calc(50vw - ${pad + 5}px)`,
          height: `calc(100vh - ${bottomReserved}px)`,
        };
      }
      return {
        left: `calc(50vw + 5px)`,
        top: `${topOffset}px`,
        width: `calc(50vw - ${pad + 5}px)`,
        height: `calc(100vh - ${bottomReserved}px)`,
      };
    }
    // 3 or more: Master left (50%), stacked right (50%)
    if (index === 0) {
      return {
        left: `${pad}px`,
        top: `${topOffset}px`,
        width: `calc(50vw - ${pad + 5}px)`,
        height: `calc(100vh - ${bottomReserved}px)`,
      };
    }
    const rightCount = total - 1;
    const rightIdx = index - 1;
    const heightPercent = 100 / rightCount;
    return {
      left: `calc(50vw + 5px)`,
      top: `calc(${topOffset}px + ${(100 - 15) * (rightIdx / rightCount)}vh * 0.85)`,
      width: `calc(50vw - ${pad + 5}px)`,
      height: `calc((100vh - ${bottomReserved + (rightCount - 1) * 8}px) / ${rightCount})`,
    };
  };

  const currentWallpaper =
    WALLPAPERS.find((w) => w.id === themeState.wallpaperId) || WALLPAPERS[0];

  const desktopShortcuts: { id: AppId; label: string; badge: string }[] = [
    {
      id: 'lyra',
      label: 'Lyra IA',
      badge: 'IA Locale · Alt+L',
    },
    {
      id: 'brave',
      label: 'Brave Browser',
      badge: 'Shields Anti-Pub',
    },
    {
      id: 'outlook',
      label: 'Microsoft Outlook',
      badge: 'Mail & Calendrier',
    },
    {
      id: 'editor',
      label: 'Visual Studio Code',
      badge: 'IDE Linux & Win32',
    },
    {
      id: 'crystaldisk',
      label: 'CrystalDiskInfo',
      badge: 'Santé SSD S.M.A.R.T.',
    },
    {
      id: 'hwinfo',
      label: 'HWiNFO64 Sondes',
      badge: 'CPU · GPU · DDR5',
    },
    {
      id: 'files',
      label: 'Explorateur Btrfs',
      badge: 'Docs · Images · Vidéos',
    },
    {
      id: 'control',
      label: 'Defender & Disques',
      badge: 'Antivirus · GPU · TRIM',
    },
    {
      id: 'terminal',
      label: 'CMD & PowerShell',
      badge: 'C:\\> · PS · Bash',
    },
    {
      id: 'packages',
      label: 'Aether Store',
      badge: 'Win32 .exe & Linux',
    },
    {
      id: 'xbox',
      label: 'Xbox Game Pass',
      badge: 'Cloud 60 FPS & Proton',
    },
    {
      id: 'studio',
      label: 'Paramètres',
      badge: 'Système AetherOS',
    },
    {
      id: 'monitor',
      label: 'Gestion. Tâches',
      badge: 'Ctrl+Shift+Echap',
    },
    {
      id: 'devmgr',
      label: 'Périphériques',
      badge: 'PCIe · USB · DKMS',
    },
    {
      id: 'booster',
      label: 'Turbo Booster',
      badge: 'Perf & Nettoyage',
    },
    {
      id: 'builder',
      label: 'Créer mon ISO',
      badge: 'Image Bootable',
    },
  ];

  // Floating Taskbar Drag & Lock Handlers
  const handleTaskbarPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (themeState.taskbarLocked) {
      triggerToast('La barre des tâches est verrouillée. Cliquez sur le cadenas pour la déplacer.');
      return;
    }
    e.stopPropagation();
    const rect = taskbarRef.current?.getBoundingClientRect();
    const startX = rect ? rect.left : themeState.taskbarCustomCoords?.x || 80;
    const startY = rect ? rect.top : themeState.taskbarCustomCoords?.y || 520;

    setIsDraggingTaskbar(true);
    taskbarDragOffset.current = {
      x: e.clientX - startX,
      y: e.clientY - startY,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleTaskbarPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingTaskbar || themeState.taskbarLocked) return;
    const nextX = Math.max(12, Math.min(window.innerWidth - 320, e.clientX - taskbarDragOffset.current.x));
    const nextY = Math.max(52, Math.min(window.innerHeight - 68, e.clientY - taskbarDragOffset.current.y));
    setThemeState((prev) => ({
      ...prev,
      taskbarPosition: 'custom',
      taskbarCustomCoords: { x: nextX, y: nextY },
    }));
  };

  const handleTaskbarPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingTaskbar) return;
    setIsDraggingTaskbar(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const toggleTaskbarLock = () => {
    setThemeState((prev) => {
      const nextLocked = !prev.taskbarLocked;
      triggerToast(
        nextLocked
          ? 'Barre des tâches flottante verrouillée à sa position actuelle.'
          : 'Barre des tâches déverrouillée : glissez la poignée pour la placer où vous voulez.'
      );
      return { ...prev, taskbarLocked: nextLocked };
    });
  };

  return (
    <div
      className={`relative w-screen h-screen overflow-hidden select-none bg-gradient-to-br ${currentWallpaper.fallbackGradient}`}
    >
      {/* High-Res Generated Desktop Wallpaper with Resilient Fallback */}
      <img
        src={currentWallpaper.url}
        alt={currentWallpaper.name}
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-500"
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).style.display = 'none';
        }}
      />
      {/* Subtle scrim + optical micro-scanlines for crisp contrast on desktop icons and top bar */}
      <div className="absolute inset-0 bg-[#040710]/30 dark:bg-[#040710]/48 pointer-events-none" />
      <div className="absolute inset-0 cyber-scanlines opacity-75 pointer-events-none" />

      {/* Live Screen Brightness (Luminosité DDC/CI) & Night Light Filter Overlay */}
      <div
        className="fixed inset-0 z-45 pointer-events-none transition-opacity duration-200"
        style={{
          backgroundColor: nightLight ? 'rgba(255, 140, 40, 0.14)' : 'transparent',
          boxShadow:
            brightness < 100
              ? `inset 0 0 0 9999px rgba(0, 0, 0, ${((100 - brightness) / 100) * 0.68})`
              : 'none',
        }}
      />

      {/* =====================================================================
          UEFI BGRT BOOT LOGO SPLASH SCREEN (AetherOS propulsé par CD-Tech)
          ===================================================================== */}
      {isUefiBooting && (
        <div className="fixed inset-0 z-50 bg-[#040710] cyber-grid-overlay flex flex-col items-center justify-between py-14 px-6 text-white select-none">
          {/* Top UEFI SecureBoot Firmware Line */}
          <div className="text-[11px] font-mono tracking-widest text-cyan-400/80 flex items-center gap-2">
            <span>UEFI v2.10 BGRT · Secure Boot Actif · {distroConfig.distroName}</span>
          </div>

          {/* Center Glowing AetherOS Emblem + "AetherOS propulsé par CD-Tech" */}
          <div className="flex flex-col items-center">
            <div className="relative group">
              {/* Outer ambient cyberpunk glow */}
              <div className="absolute -inset-10 rounded-full bg-gradient-to-tr from-cyan-400/20 via-indigo-500/18 to-fuchsia-500/20 blur-3xl" />
              <svg
                viewBox="0 0 120 120"
                className="relative w-28 h-28 drop-shadow-[0_0_28px_rgba(0,240,255,0.68)]"
              >
                <defs>
                  <linearGradient id="uefiTL" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#00f0ff" />
                    <stop offset="100%" stopColor="#0284c7" />
                  </linearGradient>
                  <linearGradient id="uefiTR" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#fcee0a" />
                    <stop offset="100%" stopColor="#eab308" />
                  </linearGradient>
                  <linearGradient id="uefiBL" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#06b6d4" />
                    <stop offset="100%" stopColor="#1e3a8a" />
                  </linearGradient>
                  <linearGradient id="uefiBR" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#ff2a6d" />
                    <stop offset="100%" stopColor="#be123c" />
                  </linearGradient>
                </defs>
                {/* 4 Angular Cyberpunk Geometric UEFI Panes with Central Aether Diamond Core */}
                <polygon points="22,14 56,14 56,56 14,56 14,22" fill="url(#uefiTL)" />
                <polygon points="64,14 98,14 106,22 106,56 64,56" fill="url(#uefiTR)" />
                <polygon points="14,64 56,64 56,106 22,106 14,98" fill="url(#uefiBL)" />
                <polygon points="64,64 106,64 106,98 98,106 64,106" fill="url(#uefiBR)" />
                <circle cx="60" cy="60" r="12" fill="#040710" />
                <path d="M60 50L68 60L60 70L52 60Z" fill="#00f0ff" />
              </svg>
            </div>

            {/* Primary Boot Brand Line: AetherOS propulsé par [CD-Tech Logo] CD-Tech */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5 text-center">
              <span className="text-3xl font-bold font-display tracking-wider text-white">
                {osShortName}
              </span>
              <span className="text-base font-medium text-slate-300/90">
                propulsé par
              </span>
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-gradient-to-r from-[#071c36]/85 via-[#180c36]/85 to-[#330829]/85 border border-cyan-400/40 shadow-[0_0_20px_rgba(0,240,255,0.25)]">
                <CdTechLogo className="w-7 h-7 shrink-0" />
                <span className="text-xl font-extrabold font-display tracking-wider bg-gradient-to-r from-[#00f0ff] via-indigo-300 to-[#ff2a6d] bg-clip-text text-transparent">
                  CD-Tech
                </span>
              </span>
            </div>

            <div className="text-xs text-cyan-300/80 font-mono mt-2.5">
              {distroConfig.distroName} · Noyau Hybride Linux & DirectX 12
            </div>

            {/* Circular Boot Spinner */}
            <div className="mt-9 flex flex-col items-center gap-4">
              <div className="w-9 h-9 rounded-full border-2 border-cyan-500/20 border-t-cyan-400 border-r-[#fcee0a] animate-spin" />
              <div className="text-xs font-mono text-slate-300 text-center max-w-md">
                {uefiBootStage}
              </div>
            </div>
          </div>

          {/* Bottom Skip / Status Footer */}
          <div className="flex flex-col items-center gap-2">
            <button
              onClick={() => setIsUefiBooting(false)}
              className="px-5 py-2 cyber-chamfer-sm bg-[#fcee0a] hover:bg-[#fff44f] text-xs font-bold font-display tracking-wide text-slate-950 transition-colors"
            >
              Entrer directement sur le bureau →
            </button>
            <div className="text-[10px] font-mono text-slate-500">
              CD-Tech UEFI Firmware · Plymouth BGRT · Btrfs @root · Wi-Fi 6E & Bluetooth 5.4 prêts
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TOP BAR CONTRACT (3 Zones separated by gap-8: Brand | 5 Nav Links | 1 Primary CTA)
          ===================================================================== */}
      <header
        className={`relative z-40 flex items-center justify-between gap-8 px-5 transition-all text-slate-900 dark:text-slate-100 ${
          isMacCyber
            ? 'h-10 border-b border-white/20 bg-white/55 dark:bg-[#071124]/56 backdrop-blur-3xl backdrop-saturate-200 shadow-[0_4px_24px_rgba(0,240,255,0.08)]'
            : 'h-11 border-b border-slate-200 dark:border-cyan-400/30 bg-white/88 dark:bg-[#060913]/92 backdrop-blur-xl'
        }`}
      >
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#desktop"
          onClick={(e) => {
            e.preventDefault();
            openOrToggleApp('builder', true);
          }}
          className="text-base font-bold font-display tracking-wider text-slate-900 dark:text-cyan-300 whitespace-nowrap shrink-0"
        >
          {distroConfig.distroName}
        </a>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-600 dark:text-slate-300">
          <a
            href="#accueil"
            onClick={(e) => {
              e.preventDefault();
              openOrToggleApp('welcome', true);
            }}
            className="hover:text-slate-900 dark:hover:text-cyan-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Accueil & Migration
          </a>
          <a
            href="#runtime"
            onClick={(e) => {
              e.preventDefault();
              openOrToggleApp('runtime', true);
            }}
            className="hover:text-slate-900 dark:hover:text-cyan-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Exécuteur .exe & Linux
          </a>
          <a
            href="#fichiers"
            onClick={(e) => {
              e.preventDefault();
              openOrToggleApp('files', true);
            }}
            className="hover:text-slate-900 dark:hover:text-cyan-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Disque C:\ & /home
          </a>
          <a
            href="#paquets"
            onClick={(e) => {
              e.preventDefault();
              openOrToggleApp('packages', true);
            }}
            className="hover:text-slate-900 dark:hover:text-cyan-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Logithèque
          </a>
          <a
            href="#tiling"
            onClick={(e) => {
              e.preventDefault();
              setThemeState((prev) => ({
                ...prev,
                layoutMode: prev.layoutMode === 'floating' ? 'tiling' : 'floating',
              }));
            }}
            className="hover:text-slate-900 dark:hover:text-cyan-300 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {themeState.layoutMode === 'tiling' ? 'Mode Flottant' : 'Pavage Auto-Tiling'}
          </a>
        </nav>

        {/* Zone 3: 1 Primary Action Button */}
        <div className="flex items-center shrink-0">
          <button
            onClick={() => openOrToggleApp('builder', true)}
            className="px-4 py-1.5 text-xs font-bold font-display tracking-wide text-slate-950 bg-[#fcee0a] hover:bg-[#fff44f] cyber-chamfer-sm transition-colors whitespace-nowrap shrink-0 shadow-[0_0_14px_rgba(252,238,10,0.28)]"
          >
            Compiler mon ISO
          </button>
        </div>
      </header>

      {/* =====================================================================
          DESKTOP CANVAS & SHORTCUTS
          ===================================================================== */}
      <main
        onClick={() => {
          setStartMenuOpen(false);
          setQuickPanelOpen(false);
          setNotificationCenterOpen(false);
          setDesktopContextMenu(null);
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          const clampedX = Math.min(e.clientX, window.innerWidth - 270);
          const clampedY = Math.min(e.clientY, window.innerHeight - 360);
          setDesktopContextMenu({
            x: Math.max(12, clampedX),
            y: Math.max(12, clampedY),
          });
        }}
        className="relative z-10 w-full h-[calc(100vh-100px)] p-4 flex items-start justify-between"
      >
        {/* Left Desktop Application Shortcuts — Vertical-Flowing Columns (never clips under taskbar) */}
        <div className="flex flex-col flex-wrap content-start gap-x-2 gap-y-2 h-[calc(100vh-124px)]">
          {desktopShortcuts.map((item) => (
            <button
              key={item.id}
              onClick={(e) => {
                e.stopPropagation();
                setDesktopContextMenu(null);
                openOrToggleApp(item.id, true);
              }}
              onContextMenu={(e) => {
                e.preventDefault();
                e.stopPropagation();
                const clampedX = Math.min(e.clientX, window.innerWidth - 270);
                const clampedY = Math.min(e.clientY, window.innerHeight - 320);
                setDesktopContextMenu({
                  x: Math.max(12, clampedX),
                  y: Math.max(12, clampedY),
                  shortcut: item,
                });
              }}
              title={`${item.label} — ${item.badge} (Clic droit pour plus d'actions)`}
              className="group w-24 flex flex-col items-center px-1.5 py-2 rounded-md border border-transparent hover:border-cyan-400/40 bg-transparent hover:bg-cyan-500/12 active:scale-95 text-center transition-all"
            >
              <div className="mb-1.5 group-hover:scale-110 transition-transform drop-shadow-[0_4px_12px_rgba(0,0,0,0.65)]">
                <AppBrandIcon appId={item.id} size="lg" />
              </div>
              <span className="text-[11px] font-semibold text-white group-hover:text-cyan-200 leading-tight truncate w-full drop-shadow-[0_1px_5px_rgba(0,0,0,0.98)]">
                {item.label}
              </span>
            </button>
          ))}
        </div>

        {/* Right Desktop Futuristic Cyberpunk HUD Widget */}
        <div
          onClick={(e) => e.stopPropagation()}
          className={`hidden xl:flex flex-col gap-3 w-72 p-4 text-white relative overflow-hidden ${
            isMacCyber
              ? 'rounded-2xl bg-gradient-to-br from-[#081d38]/48 via-[#150e36]/46 to-[#300a2e]/48 border border-white/25 ring-1 ring-inset ring-white/15 backdrop-blur-3xl backdrop-saturate-200 shadow-[0_0_32px_rgba(0,240,255,0.18),0_20px_50px_rgba(0,0,0,0.55)]'
              : 'rounded-md bg-gradient-to-br from-[#042138]/58 via-[#140a32]/56 to-[#35072b]/58 border border-cyan-400/35 backdrop-blur-2xl backdrop-saturate-150 cyber-glow-cyan'
          }`}
        >
          <div aria-hidden="true" className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#00f0ff] via-[#ff2a6d] to-[#fcee0a]" />
          <div className="flex items-center justify-between pt-0.5">
            <div>
              <div className="text-sm font-bold font-display tracking-wide text-cyan-200">
                Station Hybride Active
              </div>
              <div className="text-[11px] font-mono text-slate-300">
                {realTelemetry ? `${realTelemetry.hostname} · Linux ${realTelemetry.kernel}` : distroConfig.distroName}
              </div>
            </div>
            <ShieldCheck className="w-5 h-5 text-cyan-400" />
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 rounded-sm bg-[#0b1324]/85 border border-cyan-500/25">
              <div className="text-[10px] text-slate-400">RAM Utilisée</div>
              <div className="text-sm font-bold font-mono tabular-nums text-cyan-300">
                {liveRamMb} Mo
              </div>
              <div className="text-[10px] text-emerald-400">
                {realTelemetry
                  ? `/${realTelemetry.ramTotalMb} Mo · CPU ${realTelemetry.cpuLoadPct ?? 0}%`
                  : turboMode
                  ? 'Mode Turbo Actif'
                  : '-84% vs Win11'}
              </div>
            </div>
            <div className="p-2.5 rounded-sm bg-[#0b1324]/85 border border-[#fcee0a]/25">
              <div className="text-[10px] text-slate-400">Pont DirectX 12</div>
              <div className="text-sm font-bold font-mono tabular-nums text-[#fcee0a]">
                {realTelemetry?.wineReady ? 'Wine + Proton' : 'Proton 9.2'}
              </div>
              <div className="text-[10px] text-slate-400">
                {realTelemetry ? `${realTelemetry.diskFreeGb} Go libres` : 'Apps .exe prêtes'}
              </div>
            </div>
          </div>

          <div className="space-y-1.5 pt-1">
            <button
              onClick={() => openOrToggleApp('lyra', true)}
              className="w-full py-2 px-3 rounded-sm bg-gradient-to-r from-[#00f0ff]/90 via-indigo-500/90 to-[#ff2a6d]/90 hover:brightness-110 text-white font-bold font-display tracking-wide text-xs transition-all flex items-center justify-between"
            >
              <span>Parler à Lyra IA Locale</span>
              <span className="text-[10px] font-mono opacity-90">Alt+L</span>
            </button>
            <button
              onClick={toggleLyraWakeWord}
              className={`w-full py-1.5 px-3 rounded-sm border font-mono text-[11px] font-semibold transition-all flex items-center justify-between ${
                lyraWakeArmed
                  ? 'bg-fuchsia-500/25 border-fuchsia-400 text-fuchsia-200 animate-pulse'
                  : lyraWakeWordEnabled
                    ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200'
                    : 'bg-[#0b1324]/80 border-cyan-500/25 hover:border-cyan-400/50 text-slate-300'
              }`}
            >
              <span className="flex items-center gap-1.5">
                {lyraWakeWordEnabled ? <Mic className="w-3.5 h-3.5 text-cyan-300" /> : <MicOff className="w-3.5 h-3.5 text-slate-400" />}
                <span>Réveil vocal « Lyra »</span>
              </span>
              <span>{lyraWakeArmed ? 'ÉCOUTE' : lyraWakeWordEnabled ? 'ACTIF' : 'OFF'}</span>
            </button>
            <button
              onClick={() => openOrToggleApp('welcome', true)}
              className="w-full py-1.5 px-3 cyber-chamfer-sm bg-[#fcee0a] hover:bg-[#fff44f] text-slate-950 font-bold font-display tracking-wide text-xs transition-colors"
            >
              Assistant Migration Windows
            </button>
            <button
              onClick={() => openOrToggleApp('runtime', true)}
              className="w-full py-1.5 px-3 rounded-sm bg-cyan-500/12 hover:bg-cyan-500/22 border border-cyan-400/35 text-cyan-100 font-medium text-xs transition-colors"
            >
              Lancer un Jeu .exe ou Appli Linux
            </button>
            <div className="pt-1 flex items-center justify-between text-[10px] font-mono text-emerald-300/90">
              <span>Sécurité Nobara Auto</span>
              <span>{autoUpdateState.nobaraAutoSecurity ? 'Active · 0 CVE' : 'Manuel'}</span>
            </div>
          </div>
        </div>

        {/* Floating Lyra Wake-Word Voice HUD Banner */}
        {(lyraWakeArmed || lyraVoiceBanner) && (
          <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-2.5 rounded-full border border-fuchsia-400/60 bg-gradient-to-r from-[#05142b]/95 via-[#180a36]/95 to-[#31082d]/95 text-white text-xs shadow-[0_0_28px_rgba(0,240,255,0.35),0_0_24px_rgba(217,70,239,0.35)] backdrop-blur-2xl">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping shrink-0" />
            <span className="font-bold font-display tracking-wide text-cyan-300">LYRA</span>
            <span className="text-slate-100">{lyraVoiceBanner || 'Je vous écoute...'}</span>
          </div>
        )}

        {/* Toast Notification Banner */}
        {toastMessage && (
          <div className="fixed top-14 right-5 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-md border border-cyan-400/50 bg-[#060a14]/95 text-cyan-50 text-xs shadow-[0_0_24px_rgba(0,240,255,0.2)] backdrop-blur-xl">
            <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* =====================================================================
            DESKTOP & APPLICATION RIGHT-CLICK CONTEXT MENU (Cyberpunk HUD)
            ===================================================================== */}
        {desktopContextMenu && (
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ left: `${desktopContextMenu.x}px`, top: `${desktopContextMenu.y}px` }}
            className="fixed z-50 w-64 py-1.5 rounded-md border border-slate-200/70 dark:border-cyan-400/40 bg-gradient-to-br from-white/74 via-sky-50/70 to-fuchsia-50/70 dark:from-[#042138]/70 dark:via-[#140a32]/68 dark:to-[#35072b]/70 backdrop-blur-2xl backdrop-saturate-150 shadow-2xl text-xs text-slate-800 dark:text-slate-100"
          >
            {desktopContextMenu.shortcut ? (
              <>
                <div className="px-3 py-2 border-b border-slate-200/70 dark:border-slate-800 flex items-center gap-2.5">
                  <AppBrandIcon appId={desktopContextMenu.shortcut.id} size="sm" />
                  <div className="truncate">
                    <div className="font-bold truncate">{desktopContextMenu.shortcut.label}</div>
                    <div className="text-[10px] text-slate-400 truncate">
                      {desktopContextMenu.shortcut.badge}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    openOrToggleApp(desktopContextMenu.shortcut!.id, true);
                    setDesktopContextMenu(null);
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-sky-500/15 hover:text-sky-600 dark:hover:text-sky-400 flex items-center gap-2.5 font-semibold transition-colors"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-sky-500" />
                  <span>Ouvrir {desktopContextMenu.shortcut.label}</span>
                </button>

                <button
                  onClick={() => {
                    openOrToggleApp(desktopContextMenu.shortcut!.id, true);
                    triggerToast(
                      `${desktopContextMenu.shortcut!.label} exécuté en mode Administrateur (root / NT-Authority)`
                    );
                    setDesktopContextMenu(null);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-sky-500/15 hover:text-sky-600 dark:hover:text-sky-400 flex items-center gap-2.5 transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Exécuter en tant qu'Administrateur</span>
                </button>

                <div className="my-1 border-t border-slate-200/70 dark:border-slate-800" />

                <button
                  onClick={() => {
                    openOrToggleApp(desktopContextMenu.shortcut!.id, true);
                    snapWindow(desktopContextMenu.shortcut!.id, 'left');
                    setDesktopContextMenu(null);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-sky-500/15 hover:text-sky-600 dark:hover:text-sky-400 flex items-center gap-2.5 transition-colors"
                >
                  <LayoutGrid className="w-3.5 h-3.5 text-blue-500" />
                  <span>Ouvrir ancré à gauche (1/2 écran)</span>
                </button>

                <button
                  onClick={() => {
                    openOrToggleApp(desktopContextMenu.shortcut!.id, true);
                    snapWindow(desktopContextMenu.shortcut!.id, 'top-left');
                    setDesktopContextMenu(null);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-sky-500/15 hover:text-sky-600 dark:hover:text-sky-400 flex items-center gap-2.5 transition-colors"
                >
                  <LayoutGrid className="w-3.5 h-3.5 text-violet-500" />
                  <span>Ouvrir dans l'angle (1/4 écran)</span>
                </button>

                <div className="my-1 border-t border-slate-200/70 dark:border-slate-800" />

                <button
                  onClick={() => {
                    openOrToggleApp('monitor', true);
                    setDesktopContextMenu(null);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-sky-500/15 hover:text-sky-600 dark:hover:text-sky-400 flex items-center gap-2.5 transition-colors"
                >
                  <Activity className="w-3.5 h-3.5 text-rose-500" />
                  <span>Inspecter dans le Moniteur Système</span>
                </button>
              </>
            ) : (
              <>
                <div className="px-3 py-1.5 border-b border-slate-200/70 dark:border-slate-800 flex items-center justify-between">
                  <span className="font-bold text-slate-700 dark:text-slate-200">
                    Bureau AetherOS
                  </span>
                  <span className="text-[10px] font-mono text-sky-500">
                    Bureau {activeWorkspace}/3
                  </span>
                </div>

                <button
                  onClick={() => {
                    triggerToast('Bureau et sous-volumes Btrfs actualisés (60 Hz / Wayland).');
                    setDesktopContextMenu(null);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-sky-500/15 hover:text-sky-600 dark:hover:text-sky-400 flex items-center gap-2.5 font-medium transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-sky-500" />
                  <span>Actualiser le bureau</span>
                </button>

                <button
                  onClick={() => {
                    const name = `Note_Bureau_${Math.floor(100 + Math.random() * 899)}.txt`;
                    handleCreateFile(
                      name,
                      '/home/cedric/Documents',
                      `# ${name}\nCréé depuis le menu clic droit du Bureau AetherOS.\n`
                    );
                    openOrToggleApp('files', true);
                    setDesktopContextMenu(null);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-sky-500/15 hover:text-sky-600 dark:hover:text-sky-400 flex items-center gap-2.5 transition-colors"
                >
                  <FileCode className="w-3.5 h-3.5 text-blue-500" />
                  <span>Nouveau document texte (.txt)</span>
                </button>

                <button
                  onClick={() => {
                    openOrToggleApp('terminal', true);
                    setDesktopContextMenu(null);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-sky-500/15 hover:text-sky-600 dark:hover:text-sky-400 flex items-center gap-2.5 transition-colors"
                >
                  <Terminal className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Ouvrir dans le Terminal (CMD / PS / Bash)</span>
                </button>

                <button
                  onClick={() => {
                    openOrToggleApp('files', true);
                    setDesktopContextMenu(null);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-sky-500/15 hover:text-sky-600 dark:hover:text-sky-400 flex items-center gap-2.5 transition-colors"
                >
                  <Folder className="w-3.5 h-3.5 text-amber-500" />
                  <span>Explorateur de fichiers Btrfs</span>
                </button>

                <div className="my-1 border-t border-slate-200/70 dark:border-slate-800" />

                {/* Discreet Workspace Switcher inside Right-Click Menu */}
                <div className="px-3 py-1.5 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">Bureau virtuel :</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3].map((ws) => (
                      <button
                        key={ws}
                        onClick={() => {
                          setActiveWorkspace(ws);
                          triggerToast(`Basculé sur le Bureau Virtuel ${ws}`);
                          setDesktopContextMenu(null);
                        }}
                        className={`px-2 py-0.5 rounded-md text-[11px] font-semibold transition-colors ${
                          activeWorkspace === ws
                            ? 'bg-sky-600 text-white'
                            : 'bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-sky-500/20'
                        }`}
                      >
                        {ws}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => {
                    setThemeState((prev) => ({
                      ...prev,
                      layoutMode: prev.layoutMode === 'floating' ? 'tiling' : 'floating',
                    }));
                    setDesktopContextMenu(null);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-sky-500/15 hover:text-sky-600 dark:hover:text-sky-400 flex items-center gap-2.5 transition-colors"
                >
                  <LayoutGrid className="w-3.5 h-3.5 text-violet-500" />
                  <span>
                    Mode fenêtres : {themeState.layoutMode === 'tiling' ? 'Flottant (Win11)' : 'Auto-Tiling'}
                  </span>
                </button>

                <button
                  onClick={() => {
                    toggleTaskbarLock();
                    setDesktopContextMenu(null);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-sky-500/15 hover:text-sky-600 dark:hover:text-sky-400 flex items-center gap-2.5 transition-colors"
                >
                  {themeState.taskbarLocked ? (
                    <Unlock className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-amber-500" />
                  )}
                  <span>
                    {themeState.taskbarLocked
                      ? 'Déverrouiller la barre des tâches'
                      : 'Verrouiller la barre des tâches'}
                  </span>
                </button>

                <div className="my-1 border-t border-slate-200/70 dark:border-slate-800" />

                <button
                  onClick={() => {
                    openOrToggleApp('studio', true);
                    setDesktopContextMenu(null);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-sky-500/15 hover:text-sky-600 dark:hover:text-sky-400 flex items-center gap-2.5 transition-colors"
                >
                  <Sliders className="w-3.5 h-3.5 text-fuchsia-500" />
                  <span>Personnaliser thèmes & fonds d'écran</span>
                </button>

                <button
                  onClick={() => {
                    openOrToggleApp('control', true);
                    setDesktopContextMenu(null);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-sky-500/15 hover:text-sky-600 dark:hover:text-sky-400 flex items-center gap-2.5 transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Aether Defender, Pilotes & Audit OS</span>
                </button>

                <button
                  onClick={() => {
                    setDesktopContextMenu(null);
                    triggerUefiReboot();
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-sky-500/15 hover:text-sky-600 dark:hover:text-sky-400 flex items-center gap-2.5 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-sky-400" />
                  <span>Aperçu de l'amorçage UEFI (Logo Boot)</span>
                </button>
              </>
            )}
          </div>
        )}

        {/* Windows Render Layer */}
        {activeVisibleWindows.map((win, idx) => (
          <WindowFrame
            key={win.id}
            win={win}
            isFocused={focusedAppId === win.id}
            layoutMode={themeState.layoutMode}
            themePresetId={themeState.themePresetId}
            windowRadius={themeState.windowRadius}
            accentColor={themeState.accentColor}
            tiledGeometry={
              themeState.layoutMode === 'tiling'
                ? computeTiledGeometry(idx, activeVisibleWindows.length)
                : undefined
            }
            onFocus={focusWindow}
            onClose={closeWindow}
            onMinimize={minimizeWindow}
            onSnap={snapWindow}
            onMove={moveWindow}
            onResize={resizeWindow}
          >
            {win.id === 'terminal' && (
              <TerminalApp
                vfs={vfs}
                packages={packages}
                processes={processes}
                distroConfig={distroConfig}
                onInstallPackage={handleTogglePackage}
                onCreateFile={handleCreateFile}
                onOpenFileInEditor={handleOpenFileInEditor}
                onLaunchExe={handleLaunchExe}
              />
            )}
            {win.id === 'files' && (
              <FileExplorerApp
                vfs={vfs}
                onOpenFileInEditor={handleOpenFileInEditor}
                onCreateFile={handleCreateFile}
                onDeleteFile={handleDeleteFile}
                onLaunchExe={handleLaunchExe}
                onCreateBtrfsSnapshot={(label) => createBtrfsSnapshot(label, 'manual')}
              />
            )}
            {win.id === 'packages' && (
              <PackageStoreApp
                packages={packages}
                onToggleInstall={handleTogglePackage}
                onLaunchPackage={handleLaunchPackage}
                onInstallCustomFile={handleInstallCustomFile}
              />
            )}
            {win.id === 'monitor' && (
              <SystemMonitorApp
                processes={processes}
                onTerminateProcess={(pid) => {
                  setProcesses((prev) => prev.filter((p) => p.pid !== pid));
                  triggerToast(`Processus PID ${pid} arrêté.`);
                }}
                onRestoreProcesses={() => {
                  setProcesses(INITIAL_PROCESSES);
                  triggerToast('Tous les services noyau et démons Proton ont été restaurés.');
                }}
                onLaunchNewTask={(cmd) => {
                  const low = cmd.toLowerCase();
                  if (low === 'cmd' || low === 'powershell' || low === 'bash') {
                    openOrToggleApp('terminal', true);
                  } else if (low === 'studio' || low === 'settings') {
                    openOrToggleApp('studio', true);
                  } else if (low === 'devmgmt' || low === 'devmgmt.msc') {
                    openOrToggleApp('devmgr', true);
                  } else {
                    handleLaunchExe(cmd);
                  }
                }}
                onNotify={triggerToast}
                protonBridgeEnabled={themeState.protonBridgeEnabled}
                osName={distroConfig.distroName}
                turboActive={turboMode}
              />
            )}
            {win.id === 'builder' && (
              <DistroBuilderApp
                config={distroConfig}
                onChangeConfig={setDistroConfig}
                packages={packages}
                themeState={themeState}
                onApplyPreset={handleApplyPreset}
              />
            )}
            {win.id === 'studio' && (
              <DesktopStudioApp
                themeState={themeState}
                onUpdateTheme={(partial) =>
                  setThemeState((prev) => ({ ...prev, ...partial }))
                }
                onTileAllWindows={() => {
                  triggerToast('Pavage dynamique Hyprland activé sur les fenêtres ouvertes.');
                }}
                distroConfig={distroConfig}
                onChangeDistroConfig={setDistroConfig}
                activeWorkspace={activeWorkspace}
                onChangeWorkspace={(ws) => {
                  setActiveWorkspace(ws);
                  triggerToast(`Basculé sur le Bureau Virtuel ${ws}`);
                }}
                wifiEnabled={wifiEnabled}
                onToggleWifi={(next) => {
                  setWifiEnabled(next);
                  triggerToast(next ? `Wi-Fi 6E activé (${activeWifiSsid})` : 'Wi-Fi désactivé');
                }}
                activeWifiSsid={activeWifiSsid}
                onSelectWifiSsid={(ssid) => {
                  setActiveWifiSsid(ssid);
                  triggerToast(`Connecté au réseau Wi-Fi : ${ssid}`);
                }}
                bluetoothEnabled={bluetoothEnabled}
                onToggleBluetooth={(next) => {
                  setBluetoothEnabled(next);
                  triggerToast(next ? 'Bluetooth 5.4 activé' : 'Bluetooth désactivé');
                }}
                connectedBtDevices={connectedBtDevices}
                onToggleBtDevice={(name) => {
                  setBluetoothEnabled(true);
                  setConnectedBtDevices((prev) => {
                    const exists = prev.includes(name);
                    triggerToast(
                      exists ? `Bluetooth déconnecté : ${name}` : `Bluetooth connecté : ${name}`
                    );
                    return exists ? prev.filter((d) => d !== name) : [...prev, name];
                  });
                }}
                volume={volume}
                onChangeVolume={(val) => {
                  setIsMuted(val === 0);
                  setVolume(val);
                }}
                isMuted={isMuted}
                onToggleMute={(next) => {
                  setIsMuted(next);
                  triggerToast(next ? 'Son coupé (Muet)' : `Son activé (${volume}%)`);
                }}
                audioOutput={audioOutput}
                onChangeAudioOutput={(out) => {
                  setAudioOutput(out);
                  triggerToast(`Sortie audio basculée sur : ${out}`);
                }}
                onTestSound={playVolumeChime}
                brightness={brightness}
                onChangeBrightness={setBrightness}
                nightLight={nightLight}
                onToggleNightLight={(next) => {
                  setNightLight(next);
                  triggerToast(
                    next
                      ? 'Éclairage nocturne activé (3800K)'
                      : 'Éclairage nocturne désactivé'
                  );
                }}
                onTriggerUefiReboot={triggerUefiReboot}
                notificationsEnabled={notificationsEnabled}
                onToggleNotifications={(next) => {
                  setNotificationsEnabled(next);
                  triggerToast(
                    next ? 'Notifications système activées.' : 'Notifications système désactivées.',
                    true
                  );
                }}
                onFactoryReset={handleFactoryReset}
                autoUpdateState={autoUpdateState}
                onUpdateAutoUpdate={handleUpdateAutoUpdate}
                onRunNobaraUpdate={runNobaraSecurityUpdate}
                onRunLyraUpdate={runLyraNeuralUpdate}
                isUpdatingNobara={isUpdatingNobara}
                isUpdatingLyra={isUpdatingLyra}
                btrfsSnapshots={btrfsSnapshots}
                onCreateBtrfsSnapshot={createBtrfsSnapshot}
                onRestoreBtrfsSnapshot={(id) => {
                  restoreBtrfsSnapshot(id);
                }}
                onDeleteBtrfsSnapshot={deleteBtrfsSnapshot}
                activeUser={activeUser}
                onSwitchUser={(u) => {
                  setActiveUser(u);
                  triggerToast(`Session active basculée sur : ${u === 'guest' ? 'Invité (Sandbox)' : 'Cédric (Admin)'}`);
                }}
                sessionPinHash={sessionPinHash}
                onSetSessionPinHash={setSessionPinHash}
                onLockSession={() => setIsLocked(true)}
                ollamaConfig={ollamaConfig}
                ollamaConnected={ollamaConnected}
                onOpenLyra={() => openOrToggleApp('lyra', true)}
                liveRamMb={liveRamMb}
                onNotify={triggerToast}
              />
            )}
            {win.id === 'editor' && (
              <CodeEditorApp
                activeFile={activeEditorFile}
                vfs={vfs}
                onSaveFile={handleSaveFile}
                onSelectFile={setActiveEditorFile}
                onRunScriptInTerminal={(scriptName) => {
                  openOrToggleApp('terminal', true);
                  triggerToast(`Exécution de ${scriptName} envoyée au Terminal Unifié.`);
                }}
              />
            )}
            {win.id === 'welcome' && (
              <WelcomeHubApp
                onOpenApp={(id) => openOrToggleApp(id, true)}
                onLaunchRuntimeApp={(target, customName) => {
                  setActiveRuntimeTarget(target);
                  setCustomBinaryName(customName);
                  openOrToggleApp('runtime', true);
                }}
                onApplyUserProfile={(prof) => {
                  if (prof === 'gamer') handleApplyPreset('gaming');
                  else if (prof === 'developer') handleApplyPreset('developer');
                  else if (prof === 'creator') handleApplyPreset('enterprise');
                  else {
                    setThemeState((prev) => ({
                      ...prev,
                      layoutMode: 'floating',
                      taskbarAlignment: 'center',
                    }));
                    triggerToast('Mode Quotidien Simple & Familier activé.');
                  }
                }}
                onImportWindowsData={handleImportWindowsData}
                windowsImported={windowsImported}
              />
            )}
            {win.id === 'runtime' && (
              <HybridAppRunner
                activeTarget={activeRuntimeTarget}
                customBinaryName={customBinaryName}
                packages={packages}
                onSelectTarget={(target, customName) => {
                  setActiveRuntimeTarget(target);
                  setCustomBinaryName(customName);
                }}
                onOpenCodeEditor={() => openOrToggleApp('editor', true)}
              />
            )}
            {win.id === 'control' && (
              <SystemControlCenterApp onNotify={triggerToast} />
            )}
            {win.id === 'brave' && (
              <BraveBrowserApp
                onDownloadInstallerToOS={(fileName, format) => {
                  handleInstallCustomFile(fileName, format);
                }}
                onOpenStore={() => openOrToggleApp('packages', true)}
              />
            )}
            {win.id === 'outlook' && (
              <OutlookApp onNotify={triggerToast} />
            )}
            {win.id === 'crystaldisk' && (
              <CrystalDiskInfoApp onNotify={triggerToast} />
            )}
            {win.id === 'hwinfo' && (
              <HwInfoApp onNotify={triggerToast} />
            )}
            {win.id === 'xbox' && (
              <XboxGamePassApp
                onNotify={triggerToast}
                onOpenIsoBuilder={() => openOrToggleApp('builder', true)}
              />
            )}
            {win.id === 'devmgr' && (
              <DeviceManagerApp onNotify={triggerToast} />
            )}
            {win.id === 'booster' && (
              <PerformanceBoosterApp
                osName={distroConfig.distroName}
                turboActive={turboMode}
                onToggleTurbo={setTurboMode}
                onNotify={triggerToast}
              />
            )}
            {win.id === 'utilities' && (
              <UtilitiesHubApp
                onSaveNoteToVfs={handleCreateFile}
                onNotify={triggerToast}
              />
            )}
            {win.id === 'lyra' && (
              <LyraAssistantApp
                osName={distroConfig.distroName}
                activeUser={activeUser}
                themeState={themeState}
                distroConfig={distroConfig}
                windows={windows}
                vfs={vfs}
                packages={packages}
                processes={processes}
                wifiEnabled={wifiEnabled}
                bluetoothEnabled={bluetoothEnabled}
                volume={volume}
                isMuted={isMuted}
                brightness={brightness}
                nightLight={nightLight}
                turboMode={turboMode}
                activeWorkspace={activeWorkspace}
                liveRamMb={liveRamMb}
                snapshotCount={btrfsSnapshots.length}
                autoUpdateState={autoUpdateState}
                isUpdatingNobara={isUpdatingNobara}
                isUpdatingLyra={isUpdatingLyra}
                wakeWordEnabled={lyraWakeWordEnabled}
                wakeWordArmed={lyraWakeArmed}
                wakeWordStatus={lyraWakeStatus}
                onToggleWakeWord={toggleLyraWakeWord}
                pendingVoiceCommand={pendingLyraVoiceCmd}
                onConsumeVoiceCommand={() => setPendingLyraVoiceCmd(null)}
                ollamaConfig={ollamaConfig}
                onUpdateOllamaConfig={handleUpdateOllamaConfig}
                ollamaConnected={ollamaConnected}
                ollamaModels={ollamaModels}
                ollamaError={ollamaError}
                isCheckingOllama={isCheckingOllama}
                onTestOllama={(ep) => testOllamaConnection(ep, false)}
                actions={{
                  openApp: (id) => openOrToggleApp(id, true),
                  closeApp: closeWindow,
                  closeAllApps,
                  snapApp: snapWindow,
                  applyThemePreset: applyThemePresetById,
                  updateTheme: (partial) => setThemeState((prev) => ({ ...prev, ...partial })),
                  setVolume: (val) => {
                    setVolume(val);
                    playVolumeChime(val);
                  },
                  setMuted: setIsMuted,
                  setBrightness,
                  setNightLight,
                  setWifi: setWifiEnabled,
                  setBluetooth: setBluetoothEnabled,
                  setTurbo: setTurboMode,
                  setWorkspace: setActiveWorkspace,
                  createFile: handleCreateFile,
                  togglePackage: handleTogglePackage,
                  launchExe: handleLaunchExe,
                  renameOs: (nextName) => {
                    setDistroConfig((prev) => ({ ...prev, distroName: nextName }));
                    triggerToast(`Système renommé en « ${nextName} ».`);
                  },
                  triggerUefiReboot,
                  applyHardwarePreset: handleApplyPreset,
                  runNobaraUpdate: runNobaraSecurityUpdate,
                  runLyraUpdate: runLyraNeuralUpdate,
                  updateAutoUpdateConfig: handleUpdateAutoUpdate,
                  lockSession: () => setIsLocked(true),
                  createBtrfsSnapshot,
                  restoreLatestSnapshot: restoreLatestBtrfsSnapshot,
                  openNotifications: () => {
                    setQuickPanelOpen(false);
                    setNotificationCenterOpen(true);
                  },
                }}
              />
            )}
          </WindowFrame>
        ))}
      </main>

      {/* =====================================================================
          START MENU & OMNIBOX LAUNCHER
          ===================================================================== */}
      <StartLauncherModal
        isOpen={startMenuOpen}
        onClose={() => setStartMenuOpen(false)}
        onOpenApp={(id) => openOrToggleApp(id, true)}
        packages={packages}
        vfs={vfs}
        distroConfig={distroConfig}
        activeUser={activeUser}
        onOpenFileInEditor={handleOpenFileInEditor}
        onTriggerUefiReboot={triggerUefiReboot}
        onLockSession={() => setIsLocked(true)}
        onResetWorkspace={() => {
          setWindows(INITIAL_WINDOWS);
          setThemeState((prev) => ({ ...prev, layoutMode: 'floating' }));
          triggerToast('Disposition du bureau réinitialisée.');
        }}
      />

      {/* =====================================================================
          PERSISTENT NOTIFICATION CENTER DRAWER
          ===================================================================== */}
      <NotificationCenterDrawer
        isOpen={notificationCenterOpen}
        notifications={notifications}
        onClose={() => setNotificationCenterOpen(false)}
        onMarkAllRead={() =>
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
        }
        onClearAll={() => setNotifications([])}
        onMarkOneRead={(id) =>
          setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, read: true } : n))
          )
        }
        onOpenApp={(id) => openOrToggleApp(id, true)}
      />

      {/* =====================================================================
          LOCK SCREEN & USER SESSION OVERLAY (SHA-256 PIN)
          ===================================================================== */}
      <LockScreenOverlay
        isLocked={isLocked}
        osName={distroConfig.distroName}
        activeUser={activeUser}
        pinHash={sessionPinHash}
        isMacCyber={isMacCyber}
        onUnlock={(u) => {
          setActiveUser(u);
          setIsLocked(false);
          triggerToast(`Session déverrouillée : ${u === 'guest' ? 'Invité (Sandbox)' : 'Cédric (Admin)'}`);
        }}
        onSetPinHash={(h) => {
          setSessionPinHash(h);
          if (h === null) {
            triggerToast('Code PIN réinitialisé localement.');
          }
        }}
        onTriggerUefiReboot={triggerUefiReboot}
      />

      {/* =====================================================================
          QUICK SETTINGS POPOVER (Wi-Fi, Bluetooth, Luminosité, Son, Bureaux)
          ===================================================================== */}
      {quickPanelOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="fixed bottom-16 right-4 z-50 w-92 max-h-[84vh] overflow-y-auto p-4 rounded-md border border-slate-200/70 dark:border-cyan-400/40 bg-gradient-to-br from-white/70 via-sky-50/66 to-fuchsia-50/66 dark:from-[#042138]/64 dark:via-[#140a32]/62 dark:to-[#35072b]/64 backdrop-blur-2xl backdrop-saturate-150 shadow-2xl text-slate-900 dark:text-slate-100 space-y-3.5"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold">Centre de Contrôle Matériel & Hybride</span>
            <button
              onClick={() => {
                setQuickPanelOpen(false);
                triggerUefiReboot();
              }}
              title="Revoir l'écran d'amorçage UEFI avec le logo AetherOS"
              className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-sky-500/15 text-sky-600 dark:text-sky-400 font-semibold flex items-center gap-1 text-[11px] transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Logo Boot UEFI</span>
            </button>
          </div>

          {/* Primary Hardware Tiles: Wi-Fi 6E/7, Bluetooth 5.4, Night Light, Auto-Tiling */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            {/* Wi-Fi Tile */}
            <div
              className={`p-2.5 rounded-xl border transition-colors ${
                wifiEnabled
                  ? 'bg-sky-600 text-white border-sky-500'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <button
                  onClick={() => {
                    const next = !wifiEnabled;
                    setWifiEnabled(next);
                    void controlRealHardware('wifi', next);
                    triggerToast(
                      next ? `Wi-Fi 6E activé (${activeWifiSsid})` : 'Wi-Fi désactivé'
                    );
                  }}
                  className="flex items-center gap-1.5 font-semibold text-left"
                >
                  {wifiEnabled ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
                  <span>Wi-Fi 6E</span>
                </button>
                <button
                  onClick={() => setShowWifiSelector((v) => !v)}
                  className="px-1.5 py-0.5 rounded bg-black/15 hover:bg-black/25 text-[10px] font-medium"
                >
                  {showWifiSelector ? 'Fermer' : 'Réseaux'}
                </button>
              </div>
              <div className="text-[10px] opacity-85 truncate mt-1">
                {wifiEnabled ? `${activeWifiSsid} · WPA3` : 'Déconnecté'}
              </div>
            </div>

            {/* Bluetooth 5.4 Tile */}
            <div
              className={`p-2.5 rounded-xl border transition-colors ${
                bluetoothEnabled
                  ? 'bg-indigo-600 text-white border-indigo-500'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <button
                  onClick={() => {
                    const next = !bluetoothEnabled;
                    setBluetoothEnabled(next);
                    void controlRealHardware('bluetooth', next);
                    triggerToast(
                      next
                        ? `Bluetooth 5.4 activé (${connectedBtDevices.length} appareils)`
                        : 'Bluetooth désactivé'
                    );
                  }}
                  className="flex items-center gap-1.5 font-semibold text-left"
                >
                  {bluetoothEnabled ? (
                    <Bluetooth className="w-3.5 h-3.5" />
                  ) : (
                    <BluetoothOff className="w-3.5 h-3.5" />
                  )}
                  <span>Bluetooth</span>
                </button>
                <button
                  onClick={() => setShowBtSelector((v) => !v)}
                  className="px-1.5 py-0.5 rounded bg-black/15 hover:bg-black/25 text-[10px] font-medium"
                >
                  {showBtSelector ? 'Fermer' : 'Appareils'}
                </button>
              </div>
              <div className="text-[10px] opacity-85 truncate mt-1">
                {bluetoothEnabled
                  ? `${connectedBtDevices.length} appareil(s) actif(s)`
                  : 'Désactivé'}
              </div>
            </div>

            {/* Auto-Tiling Tile */}
            <button
              onClick={() =>
                setThemeState((prev) => ({
                  ...prev,
                  layoutMode: prev.layoutMode === 'floating' ? 'tiling' : 'floating',
                }))
              }
              className={`p-2.5 rounded-xl border text-left transition-colors ${
                themeState.layoutMode === 'tiling'
                  ? 'bg-emerald-600 text-white border-emerald-500'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
              }`}
            >
              <div className="font-semibold">Auto-Tiling (i3)</div>
              <div className="text-[10px] opacity-80">
                {themeState.layoutMode === 'tiling' ? 'Actif (Grille)' : 'Flottant (Win11)'}
              </div>
            </button>

            {/* Night Light / Éclairage Nocturne Tile */}
            <button
              onClick={() => {
                const next = !nightLight;
                setNightLight(next);
                triggerToast(
                  next
                    ? 'Éclairage nocturne activé (Protection yeux 3800K)'
                    : 'Éclairage nocturne désactivé'
                );
              }}
              className={`p-2.5 rounded-xl border text-left transition-colors ${
                nightLight
                  ? 'bg-amber-600 text-white border-amber-500'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
              }`}
            >
              <div className="font-semibold">Mode Nocturne</div>
              <div className="text-[10px] opacity-80">
                {nightLight ? 'Filtre Chaud Actif' : 'Couleurs Standard'}
              </div>
            </button>
          </div>

          {/* Expandable Wi-Fi Network Picker */}
          {showWifiSelector && (
            <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <span>Réseaux Wi-Fi 6E / 7 détectés (NetworkManager)</span>
                <span>WPA3</span>
              </div>
              {[
                { ssid: 'Fibre-Aether-5GHz', speed: '1,8 Gbps · Wi-Fi 6E' },
                { ssid: 'Livebox-Pro-WiFi7', speed: '2,4 Gbps · Wi-Fi 7' },
                { ssid: 'Freebox-Ultra-6GHz', speed: '2,1 Gbps · Wi-Fi 6E' },
                { ssid: 'Partage-iPhone-5G', speed: '420 Mbps · Hotspot' },
              ].map((net) => {
                const isCurrent = wifiEnabled && activeWifiSsid === net.ssid;
                return (
                  <button
                    key={net.ssid}
                    onClick={() => {
                      setWifiEnabled(true);
                      setActiveWifiSsid(net.ssid);
                      triggerToast(`Connecté au réseau Wi-Fi : ${net.ssid} (${net.speed})`);
                    }}
                    className={`w-full px-2.5 py-1.5 rounded-lg flex items-center justify-between text-left transition-colors ${
                      isCurrent
                        ? 'bg-sky-600 text-white font-semibold'
                        : 'hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Wifi className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{net.ssid}</span>
                    </span>
                    <span className="text-[10px] opacity-80 shrink-0">
                      {isCurrent ? 'Connecté' : net.speed}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Expandable Bluetooth 5.4 Device Manager */}
          {showBtSelector && (
            <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <span>Périphériques Bluetooth 5.4 (BlueZ + PipeWire LDAC)</span>
              </div>
              {[
                { name: 'Casque Sony WH-1000XM5 (LDAC)', battery: '92%' },
                { name: 'Souris Logitech MX Master 3S', battery: '85%' },
                { name: 'Manette Xbox Wireless Controller', battery: '78%' },
                { name: 'AirPods Pro 2 (AAC Spatial)', battery: '100%' },
              ].map((dev) => {
                const isConnected = bluetoothEnabled && connectedBtDevices.includes(dev.name);
                return (
                  <button
                    key={dev.name}
                    onClick={() => {
                      setBluetoothEnabled(true);
                      setConnectedBtDevices((prev) => {
                        const exists = prev.includes(dev.name);
                        const next = exists
                          ? prev.filter((d) => d !== dev.name)
                          : [...prev, dev.name];
                        triggerToast(
                          exists
                            ? `Bluetooth déconnecté : ${dev.name}`
                            : `Bluetooth connecté : ${dev.name} (Batterie ${dev.battery})`
                        );
                        return next;
                      });
                    }}
                    className={`w-full px-2.5 py-1.5 rounded-lg flex items-center justify-between text-left transition-colors ${
                      isConnected
                        ? 'bg-indigo-600 text-white font-semibold'
                        : 'hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    <span className="truncate">{dev.name}</span>
                    <span className="text-[10px] opacity-85 shrink-0">
                      {isConnected ? `Connecté · ${dev.battery}` : 'Jumelé'}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Sound (Son PipeWire 24-bit) & Brightness (Luminosité Écran) Sliders */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3 text-xs">
            {/* Sound Volume Control */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 font-semibold">
                  <button
                    onClick={() => {
                      const nextMute = !isMuted;
                      setIsMuted(nextMute);
                      void controlRealHardware('mute', nextMute);
                      triggerToast(nextMute ? 'Son coupé (Muet)' : `Son activé (${volume}%)`);
                    }}
                    className="p-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-sky-500/20 text-sky-600 dark:text-sky-400 transition-colors"
                    title={isMuted ? 'Réactiver le son' : 'Couper le son'}
                  >
                    {isMuted || volume === 0 ? (
                      <VolumeX className="w-3.5 h-3.5 text-rose-500" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <span>Son PipeWire HD</span>
                </div>
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  {isMuted ? 'Muet (0%)' : `${volume}%`}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setIsMuted(val === 0);
                  setVolume(val);
                  void controlRealHardware('volume', val);
                }}
                onMouseUp={() => playVolumeChime(volume)}
                onTouchEnd={() => playVolumeChime(volume)}
                className="w-full accent-sky-500 cursor-pointer h-1.5 rounded-lg"
              />
              {/* Audio Output Device Selector */}
              <div className="flex items-center justify-between gap-2 pt-0.5">
                <span className="text-[10px] text-slate-400 flex items-center gap-1 shrink-0">
                  <Headphones className="w-3 h-3" /> Sortie :
                </span>
                <select
                  value={audioOutput}
                  onChange={(e) => {
                    setAudioOutput(e.target.value);
                    triggerToast(`Sortie audio basculée sur : ${e.target.value}`);
                  }}
                  className="text-[11px] bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 truncate max-w-[215px]"
                >
                  <option value="Casque Sony WH-1000XM5 (LDAC)">Casque Sony WH-1000XM5 (LDAC)</option>
                  <option value="Haut-parleurs Realtek ALC1220 HD">Haut-parleurs Realtek ALC1220 HD</option>
                  <option value="NVIDIA HDMI / DisplayPort Audio">NVIDIA HDMI / DisplayPort Audio</option>
                </select>
              </div>
            </div>

            {/* Brightness (Luminosité) Control */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-semibold">
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>Luminosité de l'écran</span>
                </span>
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  {brightness}%
                </span>
              </div>
              <input
                type="range"
                min={35}
                max={100}
                value={brightness}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setBrightness(val);
                  void controlRealHardware('brightness', val);
                }}
                className="w-full accent-amber-500 cursor-pointer h-1.5 rounded-lg"
              />
            </div>
          </div>

          {/* Virtual Desktops Selector in Quick Control Panel */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold">Bureaux Virtuels</span>
              <span className="text-[11px] text-slate-400">Espace actif : {activeWorkspace}</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 text-[11px]">
              {[1, 2, 3].map((ws) => (
                <button
                  key={ws}
                  onClick={() => {
                    setActiveWorkspace(ws);
                    triggerToast(`Basculé sur le Bureau Virtuel ${ws}`);
                  }}
                  className={`py-1.5 rounded-lg border font-medium transition-colors ${
                    activeWorkspace === ws
                      ? 'bg-sky-600 text-white border-sky-500'
                      : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  Bureau {ws}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Taskbar Position & Lock Controls */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold">Barre des tâches flottante</span>
              <button
                onClick={toggleTaskbarLock}
                className={`px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1 text-[11px] ${
                  themeState.taskbarLocked
                    ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                    : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                }`}
              >
                {themeState.taskbarLocked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                <span>{themeState.taskbarLocked ? 'Verrouillée' : 'Déverrouillée'}</span>
              </button>
            </div>
            <div className="grid grid-cols-4 gap-1.5 text-[11px]">
              {[
                { pos: 'bottom' as const, label: 'Bas' },
                { pos: 'top' as const, label: 'Haut' },
                { pos: 'left' as const, label: 'Gauche' },
                { pos: 'right' as const, label: 'Droite' },
              ].map((p) => (
                <button
                  key={p.pos}
                  disabled={themeState.taskbarLocked}
                  onClick={() =>
                    setThemeState((prev) => ({ ...prev, taskbarPosition: p.pos }))
                  }
                  className={`py-1.5 rounded-lg border font-medium transition-colors ${
                    themeState.taskbarPosition === p.pos
                      ? 'bg-sky-600 text-white border-sky-500'
                      : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 disabled:opacity-40'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          FLOATING & LOCKABLE WINDOWS-STYLE MICA TASKBAR
          ===================================================================== */}
      {(() => {
        const pos = themeState.taskbarPosition || 'bottom';
        const isVertical = pos === 'left' || pos === 'right';
        let floatingStyle: React.CSSProperties = {};
        let positionClasses = '';

        if (pos === 'custom' && themeState.taskbarCustomCoords) {
          floatingStyle = {
            left: `${themeState.taskbarCustomCoords.x}px`,
            top: `${themeState.taskbarCustomCoords.y}px`,
          };
        } else if (pos === 'top') {
          positionClasses = 'top-13 left-1/2 -translate-x-1/2';
        } else if (pos === 'left') {
          positionClasses = 'left-3 top-1/2 -translate-y-1/2';
        } else if (pos === 'right') {
          positionClasses = 'right-3 top-1/2 -translate-y-1/2';
        } else {
          positionClasses = 'bottom-3 left-1/2 -translate-x-1/2';
        }

        const dockItems: { id: AppId; label: string }[] = [
          { id: 'lyra', label: 'Lyra IA Locale (Alt+L)' },
          { id: 'brave', label: 'Brave' },
          { id: 'outlook', label: 'Outlook' },
          { id: 'files', label: 'Fichiers' },
          { id: 'editor', label: 'VS Code' },
          { id: 'crystaldisk', label: 'CrystalDisk' },
          { id: 'hwinfo', label: 'HWiNFO64' },
          { id: 'control', label: 'Defender' },
          { id: 'terminal', label: 'CMD / PS' },
          { id: 'packages', label: 'Store' },
          { id: 'runtime', label: 'Apps .exe' },
          { id: 'xbox', label: 'Game Pass' },
          { id: 'monitor', label: 'Gestionnaire des tâches' },
          { id: 'devmgr', label: 'Gestionnaire de périphériques' },
          { id: 'booster', label: 'Optimiseur Turbo' },
          { id: 'utilities', label: 'Calculatrice & Notes' },
          { id: 'studio', label: 'Paramètres' },
          { id: 'builder', label: 'ISO' },
        ];

        return (
          <footer
            ref={taskbarRef}
            style={floatingStyle}
            className={`fixed z-40 overflow-hidden ${positionClasses} ${
              isMacCyber
                ? `${
                    isVertical
                      ? 'flex-col py-3 px-2.5 max-h-[84vh] overflow-y-auto bg-gradient-to-b from-white/45 via-sky-50/42 to-fuchsia-50/42 dark:from-[#081d38]/48 dark:via-[#160e36]/46 dark:to-[#320a2f]/48'
                      : pos === 'custom'
                        ? 'flex-row px-4 py-2 w-[min(1160px,calc(100vw-96px))] justify-between bg-gradient-to-r from-white/45 via-sky-50/42 to-fuchsia-50/42 dark:from-[#081d38]/48 dark:via-[#160e36]/46 dark:to-[#320a2f]/48'
                        : 'flex-row px-4 py-2 w-[calc(100vw-96px)] max-w-[1380px] justify-between bg-gradient-to-r from-white/45 via-sky-50/42 to-fuchsia-50/42 dark:from-[#081d38]/48 dark:via-[#160e36]/46 dark:to-[#320a2f]/48'
                  } rounded-2xl border border-white/25 ring-1 ring-inset ring-white/20 shadow-[0_0_28px_rgba(0,240,255,0.18),0_18px_46px_rgba(0,0,0,0.58)] backdrop-blur-3xl backdrop-saturate-200`
                : `${
                    isVertical
                      ? 'flex-col py-3 px-2 max-h-[84vh] overflow-y-auto bg-gradient-to-b from-white/55 via-sky-50/55 to-fuchsia-50/55 dark:from-[#042138]/55 dark:via-[#150a30]/55 dark:to-[#330829]/55'
                      : pos === 'custom'
                        ? 'flex-row px-4 py-2 w-[min(1160px,calc(100vw-96px))] justify-between bg-gradient-to-r from-white/55 via-sky-50/55 to-fuchsia-50/55 dark:from-[#042138]/55 dark:via-[#150a30]/55 dark:to-[#330829]/55'
                        : 'flex-row px-4 py-2 w-[calc(100vw-96px)] max-w-[1380px] justify-between bg-gradient-to-r from-white/55 via-sky-50/55 to-fuchsia-50/55 dark:from-[#042138]/55 dark:via-[#150a30]/55 dark:to-[#330829]/55'
                  } border-0 rounded-md shadow-[0_14px_38px_rgba(0,0,0,0.45)] backdrop-blur-2xl backdrop-saturate-150`
            } flex items-center gap-3 text-slate-900 dark:text-slate-100 transition-all`}
          >
            {/* Left Group: Discreet Drag Grip, Lock Toggle, Start Button & Workspace Dots */}
            <div className={`flex ${isVertical ? 'flex-col' : 'flex-row'} items-center gap-2 shrink-0`}>
              {/* Ultra-Discreet Drag Grip + Lock/Unlock Micro-Controls */}
              <div className={`flex items-center gap-0.5 ${isVertical ? 'flex-col' : 'flex-row'}`}>
                <div
                  onPointerDown={handleTaskbarPointerDown}
                  onPointerMove={handleTaskbarPointerMove}
                  onPointerUp={handleTaskbarPointerUp}
                  title={
                    themeState.taskbarLocked
                      ? 'Barre verrouillée (cliquez sur le cadenas pour déplacer)'
                      : 'Glisser pour déplacer la barre des tâches'
                  }
                  className={`p-1 rounded-xs transition-opacity select-none ${
                    themeState.taskbarLocked
                      ? 'text-slate-500/30 cursor-not-allowed'
                      : 'text-slate-400/50 hover:text-cyan-300 cursor-grab active:cursor-grabbing'
                  }`}
                >
                  <GripVertical className="w-3.5 h-3.5" />
                </div>

                <button
                  onClick={toggleTaskbarLock}
                  title={
                    themeState.taskbarLocked
                      ? 'Déverrouiller la barre des tâches'
                      : 'Verrouiller la barre des tâches'
                  }
                  className={`p-1 rounded-xs transition-colors ${
                    themeState.taskbarLocked
                      ? 'text-[#fcee0a]/75 hover:text-[#fcee0a]'
                      : 'text-slate-400/40 hover:text-cyan-300'
                  }`}
                >
                  {themeState.taskbarLocked ? (
                    <Lock className="w-3 h-3" />
                  ) : (
                    <Unlock className="w-3 h-3" />
                  )}
                </button>
              </div>

              {/* Circular Cyberpunk Gradient Start Button with Centered AetherOS Logo */}
              <button
                onClick={() => setStartMenuOpen((v) => !v)}
                aria-label="Ouvrir le menu Démarrer AetherOS"
                title="Menu Démarrer AetherOS"
                className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all duration-150 bg-gradient-to-br from-cyan-400 via-indigo-600 to-fuchsia-600 hover:brightness-110 active:scale-95 ${
                  startMenuOpen
                    ? 'scale-105 shadow-[0_0_22px_rgba(0,240,255,0.55),0_0_26px_rgba(217,70,239,0.4)] ring-2 ring-cyan-300/70'
                    : 'shadow-[0_0_16px_rgba(0,240,255,0.32),0_0_18px_rgba(217,70,239,0.24)]'
                }`}
              >
                <svg
                  viewBox="0 0 120 120"
                  className="w-5 h-5 drop-shadow-[0_1px_4px_rgba(0,0,0,0.55)]"
                  aria-hidden="true"
                >
                  <polygon points="22,14 56,14 56,56 14,56 14,22" fill="#ffffff" />
                  <polygon points="64,14 98,14 106,22 106,56 64,56" fill="#cffafe" />
                  <polygon points="14,64 56,64 56,106 22,106 14,98" fill="#e0e7ff" />
                  <polygon points="64,64 106,64 106,98 98,106 64,106" fill="#fae8ff" />
                  <circle cx="60" cy="60" r="14" fill="#0b1024" />
                  <path d="M60 50L68 60L60 70L52 60Z" fill="#00f0ff" />
                </svg>
              </button>

              {/* Ultra-Discreet 3-Dot Virtual Desktop Micro-Indicator */}
              <div
                className={`flex ${isVertical ? 'flex-col py-1' : 'flex-row px-1.5'} items-center gap-1`}
                title={`Bureau Virtuel ${activeWorkspace}/3 (cliquez sur un point pour changer de bureau)`}
              >
                {[1, 2, 3].map((ws) => (
                  <button
                    key={ws}
                    onClick={() => {
                      setActiveWorkspace(ws);
                      triggerToast(`Bureau Virtuel ${ws}`);
                    }}
                    aria-label={`Bureau Virtuel ${ws}`}
                    title={`Bureau Virtuel ${ws}`}
                    className={`rounded-xs transition-all ${
                      activeWorkspace === ws
                        ? isVertical
                          ? 'w-1.5 h-3.5 bg-cyan-400'
                          : 'w-3.5 h-1.5 bg-cyan-400'
                        : 'w-1.5 h-1.5 bg-slate-500/50 hover:bg-cyan-400/70'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Center Group: Pinned & Running Native Apps Dock (Icons Only) */}
            <div
              className={`flex ${
                isVertical ? 'flex-col' : 'flex-row flex-1 justify-center overflow-x-auto'
              } items-center gap-2.5 px-2`}
            >
              {dockItems.map((item) => {
                const winState = windows.find((w) => w.id === item.id);
                const isOpen = winState?.isOpen;
                const isFocused = focusedAppId === item.id && isOpen && !winState?.isMinimized;

                return (
                  <button
                    key={item.id}
                    onClick={() => openOrToggleApp(item.id)}
                    title={item.label}
                    aria-label={item.label}
                    className={`relative p-1.5 rounded-md flex items-center justify-center transition-all ${
                      isFocused
                        ? 'bg-cyan-500/15 dark:bg-cyan-400/20 scale-110'
                        : 'hover:bg-slate-200/50 dark:hover:bg-cyan-400/12 hover:scale-110'
                    }`}
                  >
                    <AppBrandIcon appId={item.id} size="md" />
                    {isOpen && (
                      <span
                        className={`absolute ${
                          isVertical
                            ? 'right-0.5 top-1/2 -translate-y-1/2 w-1 h-3'
                            : 'bottom-0.5 left-1/2 -translate-x-1/2 h-0.5'
                        } rounded-full transition-all ${
                          isFocused ? (isVertical ? 'bg-cyan-400' : 'w-4 bg-cyan-400 shadow-[0_0_8px_#00f0ff]') : 'w-1.5 bg-slate-400'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Right Group: System Tray (Lyra Wake Mic, Wi-Fi, Bluetooth, Sound, Brightness) & Clock */}
            <div className={`flex items-center gap-1.5 shrink-0 ${isVertical ? 'flex-col pt-1 border-t' : 'pl-2 border-l'} border-slate-300/40 dark:border-cyan-400/20`}>
              <button
                onClick={toggleLyraWakeWord}
                title={
                  lyraWakeArmed
                    ? 'Lyra est à l’écoute de votre commande...'
                    : lyraWakeWordEnabled
                      ? 'Réveil vocal « Lyra » actif — dites « Lyra » ou cliquez pour couper'
                      : 'Activer le réveil vocal « Lyra » (dites « Lyra » pour lui parler)'
                }
                aria-label="Activer ou désactiver le réveil vocal Lyra"
                className={`relative p-1.5 rounded-sm border transition-all ${
                  lyraWakeArmed
                    ? 'bg-fuchsia-500/30 border-fuchsia-400 text-fuchsia-200 animate-pulse shadow-[0_0_14px_rgba(217,70,239,0.55)]'
                    : lyraWakeWordEnabled
                      ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-300 shadow-[0_0_10px_rgba(0,240,255,0.3)]'
                      : 'bg-white/40 dark:bg-white/6 hover:bg-white/60 dark:hover:bg-cyan-400/15 border-slate-300/35 dark:border-cyan-400/20 text-slate-600 dark:text-slate-300'
                }`}
              >
                {lyraWakeWordEnabled ? (
                  <Mic className="w-3.5 h-3.5" />
                ) : (
                  <MicOff className="w-3.5 h-3.5 opacity-75" />
                )}
                {lyraWakeWordEnabled && (
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                )}
              </button>

              <button
                onClick={() => {
                  setQuickPanelOpen(false);
                  setNotificationCenterOpen((v) => !v);
                }}
                title={`Centre de Notifications (${unreadNotificationCount} non lue(s))`}
                aria-label="Ouvrir le Centre de Notifications"
                className={`relative p-1.5 rounded-sm border transition-colors ${
                  notificationCenterOpen
                    ? 'bg-cyan-500/25 border-cyan-400 text-cyan-300'
                    : 'bg-white/40 dark:bg-white/6 hover:bg-white/60 dark:hover:bg-cyan-400/15 border-slate-300/35 dark:border-cyan-400/20 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Bell className="w-3.5 h-3.5" />
                {unreadNotificationCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[14px] h-[14px] px-1 rounded-full bg-fuchsia-500 text-white text-[9px] font-mono font-bold flex items-center justify-center leading-none shadow-[0_0_8px_rgba(217,70,239,0.7)]">
                    {unreadNotificationCount > 9 ? '9+' : unreadNotificationCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => {
                  setStartMenuOpen(false);
                  setQuickPanelOpen(false);
                  setNotificationCenterOpen(false);
                  setIsLocked(true);
                }}
                title="Verrouiller la session (Alt+Shift+L)"
                aria-label="Verrouiller la session"
                className="p-1.5 rounded-sm bg-white/40 dark:bg-white/6 hover:bg-fuchsia-500/20 hover:text-fuchsia-300 border border-slate-300/35 dark:border-cyan-400/20 transition-colors"
              >
                <Lock className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => {
                  setNotificationCenterOpen(false);
                  setQuickPanelOpen((v) => !v);
                }}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm bg-white/40 dark:bg-white/6 hover:bg-white/60 dark:hover:bg-cyan-400/15 border border-slate-300/35 dark:border-cyan-400/20 text-xs transition-colors"
                title={`Wi-Fi : ${wifiEnabled ? activeWifiSsid : 'Off'} · Bluetooth : ${
                  bluetoothEnabled ? `${connectedBtDevices.length} actif(s)` : 'Off'
                } · Son : ${isMuted ? 'Muet' : `${volume}%`} · Luminosité : ${brightness}%`}
              >
                {wifiEnabled ? (
                  <Wifi className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <WifiOff className="w-3.5 h-3.5 text-slate-400" />
                )}
                {bluetoothEnabled ? (
                  <Bluetooth className="w-3.5 h-3.5 text-indigo-300" />
                ) : (
                  <BluetoothOff className="w-3.5 h-3.5 text-slate-400" />
                )}
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-3.5 h-3.5 text-rose-400" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-cyan-300" />
                )}
                {!isVertical && (
                  <span className="text-[10px] font-mono text-slate-600 dark:text-slate-200">
                    {isMuted ? '0%' : `${volume}%`}
                  </span>
                )}
              </button>

              <button
                onClick={() =>
                  setThemeState((prev) => ({ ...prev, darkMode: !prev.darkMode }))
                }
                className="p-1.5 rounded-sm bg-white/40 dark:bg-white/6 hover:bg-white/60 dark:hover:bg-cyan-400/15 border border-slate-300/35 dark:border-cyan-400/20 transition-colors"
                title="Basculer Thème Clair / Sombre"
              >
                {themeState.darkMode ? (
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                ) : (
                  <Moon className="w-3.5 h-3.5 text-slate-700" />
                )}
              </button>

              {!isVertical && (
                <div className="text-right px-1 font-mono tabular-nums">
                  <div className="text-xs font-bold leading-none">{clockText}</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                    24 nov. 2026
                  </div>
                </div>
              )}
            </div>
          </footer>
        );
      })()}
    </div>
  );
}
