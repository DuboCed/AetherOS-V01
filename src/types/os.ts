export type AppId =
  | 'welcome'
  | 'brave'
  | 'outlook'
  | 'crystaldisk'
  | 'hwinfo'
  | 'control'
  | 'terminal'
  | 'files'
  | 'packages'
  | 'monitor'
  | 'studio'
  | 'builder'
  | 'editor'
  | 'runtime'
  | 'xbox'
  | 'devmgr'
  | 'booster'
  | 'utilities'
  | 'lyra';

export type ExecutableTargetId =
  | 'pkg-vscode'
  | 'pkg-steam-proton'
  | 'pkg-blender'
  | 'pkg-affinity'
  | 'pkg-docker'
  | 'pkg-office'
  | 'pkg-cyber-dx12'
  | 'pkg-powertoys'
  | 'custom-bin';

export type WindowLayoutMode = 'floating' | 'tiling';
export type SnapSide =
  | 'none'
  | 'left'
  | 'right'
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right'
  | 'maximized';

export interface WindowInstance {
  id: AppId;
  title: string;
  subtitle: string;
  workspace: number; // 1, 2, or 3
  isOpen: boolean;
  isMinimized: boolean;
  snap: SnapSide;
  zIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface VfsNode {
  id: string;
  name: string;
  type: 'folder' | 'file';
  linuxPath: string;
  winPath: string;
  parentLinuxPath: string;
  size: string;
  modified: string;
  permissions: string;
  extension?: string;
  subsystem: 'POSIX' | 'NT-Bridge' | 'Shared';
  content?: string;
}

export type AppCategory =
  | 'Jeux & DirectX 12'
  | 'Création & Studio'
  | 'Développement & IA'
  | 'Bureautique & Web'
  | 'Utilitaires & Sécurité';

export type PackageFormat =
  | 'Win32 Installer (.exe / .msi)'
  | 'Microsoft Store (MSIX / Winget)'
  | 'Linux Native (APT / .deb / .rpm)'
  | 'Flatpak / AppImage Sandbox';

export interface HybridPackage {
  id: string;
  name: string;
  publisher: string;
  cliName: string;
  version: string;
  category: AppCategory;
  ecosystem: PackageFormat;
  size: string;
  rating: string;
  downloads: string;
  installed: boolean;
  featured?: boolean;
  description: string;
  commandHint: string;
}

export interface SystemProcess {
  pid: number;
  name: string;
  subsystem: 'Linux Kernel' | 'Win32 Proton' | 'Wayland Fluent';
  user: string;
  cpu: number;
  memoryMb: number;
  status: 'Actif' | 'Veille';
}

export interface DistroConfig {
  distroName: string;
  kernelFlavor: 'Linux 6.12 LTS Zen (Faible Latence)' | 'Linux 6.12 Hardened (Sécurité Maximale)' | 'Linux 6.13 Surface & Gaming Hybrid';
  shellType: 'Zsh + PowerShell Core Unified' | 'Bash + Fish POSIX' | 'Nushell Structured Bridge';
  winSubsystem: 'Proton-GE 9.2 + DXVK / VKD3D' | 'Win32 Native Container (Sans VM)' | 'Minimal POSIX Only';
  packageManager: 'aether-pkg (APT + Winget + Flatpak)' | 'pacman + AUR + Winget' | 'dnf + Flatpak';
  desktopShell: 'Aether Fluent (Barre centrée + Tiling Hyprland)' | 'Classique Windows Pro (Menu Démarrer Gauche)' | 'GNOME/KDE Minimal Dock';
  filesystemType: 'Btrfs (Snapshots Instantanés + Pont NTFS)' | 'ZFS (Compression & RAID)' | 'Ext4 + ExFAT Bridge';
  telemetryPolicy: 'Zéro Télémétrie (100% Local)' | 'Diagnostics Anonymes Kernel';
}

export type ThemePresetId =
  | 'cyberpunk-2077'
  | 'macos-cyber-glass'
  | 'cyber-monolith'
  | 'lumina-fluent'
  | 'nordic-emerald'
  | 'solaris-sunset'
  | 'graphite-pro'
  | 'crystal-daylight'
  | 'amethyst-creator';

export type TaskbarDockPosition = 'bottom' | 'top' | 'left' | 'right' | 'custom';

export interface OSThemeState {
  themePresetId: ThemePresetId;
  darkMode: boolean;
  accentColor: 'cyan' | 'sky' | 'emerald' | 'amber' | 'violet' | 'rose' | 'slate';
  wallpaperId: 'cyber-city' | 'macos-cyber-liquid' | 'cyber-grid' | 'aurora' | 'nordic' | 'titanium';
  layoutMode: WindowLayoutMode;
  windowRadius: 'rounded-xl' | 'rounded-2xl' | 'rounded-md';
  glassOpacity: 'high' | 'ultra' | 'solid';
  gapSize: number;
  taskbarAlignment: 'center' | 'left';
  taskbarPosition?: TaskbarDockPosition;
  taskbarCustomCoords?: { x: number; y: number };
  taskbarLocked?: boolean;
  protonBridgeEnabled: boolean;
  autoTilingKeybinds: boolean;
}

export interface AutoUpdateState {
  nobaraAutoSecurity: boolean;
  nobaraChannel: 'security-auto' | 'full-nobara-auto' | 'manual';
  nobaraFrequency: 'every-6h' | 'daily' | 'on-boot';
  btrfsSnapshotBeforeUpdate: boolean;
  nobaraLastSync: string;
  nobaraSecurityPatchesApplied: number;
  lyraAutoUpdate: boolean;
  lyraFrequency: 'daily' | 'weekly';
  lyraModelVersion: string;
  lyraLastSync: string;
}

export type UserProfileId = 'cedric' | 'guest';

export interface OllamaConfig {
  enabled: boolean;
  endpoint: string;
  model: string;
  temperature: number;
}

export type OSNotificationCategory = 'security' | 'lyra' | 'btrfs' | 'system';

export interface OSNotification {
  id: string;
  message: string;
  category: OSNotificationCategory;
  timestamp: string;
  read: boolean;
}

export interface BtrfsSnapshotPayload {
  themeState: OSThemeState;
  distroConfig: DistroConfig;
  vfs: VfsNode[];
  packages: HybridPackage[];
  autoUpdateState: AutoUpdateState;
  activeWorkspace: number;
  turboMode: boolean;
  wifiEnabled: boolean;
  bluetoothEnabled: boolean;
  volume: number;
  brightness: number;
  nightLight: boolean;
}

export interface BtrfsSnapshot {
  id: string;
  name: string;
  createdAt: string;
  reason: 'manual' | 'nobara-auto' | 'lyra';
  sizeLabel: string;
  state: BtrfsSnapshotPayload;
}


