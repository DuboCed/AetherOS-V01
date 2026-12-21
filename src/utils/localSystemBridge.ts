export type NativeAetherTarget =
  | 'calamares'
  | 'terminal'
  | 'brave'
  | 'files'
  | 'settings'
  | 'security'
  | 'clamscan'
  | 'install_lyra'
  | 'win32_setup'
  | 'win32_reset'
  | 'win32_cfg'
  | 'win32_kill'
  | 'win32_log';

export interface AetherSystemStatus {
  hostname: string;
  user?: string;
  homeDir?: string;
  kernel: string;
  cpuModel?: string;
  cpuCores?: number;
  cpuLoadPct?: number;
  gpuName?: string;
  ramUsedMb: number;
  ramTotalMb: number;
  diskTotalGb?: number;
  diskFreeGb: number;
  ollamaActive: boolean;
  ollamaInstalled?: boolean;
  wineReady?: boolean;
  winetricksReady?: boolean;
  dxvkReady?: boolean;
  win32PrefixInitialized?: boolean;
  win32PrefixReady?: boolean;
  clamavReady?: boolean;
  calamaresReady: boolean;
  uptimeSec?: number;
  wifiEnabled?: boolean;
  wifiSsid?: string;
  bluetoothEnabled?: boolean;
  volume?: number;
  isMuted?: boolean;
  brightness?: number;
}

export interface RealFsItem {
  name: string;
  path: string;
  isDir: boolean;
  sizeBytes: number;
  mtime: number;
  ext: string;
}

export interface RealFsListResponse {
  ok: boolean;
  homeDir: string;
  path: string;
  items: RealFsItem[];
}

export interface RealExecResponse {
  ok: boolean;
  stdout: string;
  stderr: string;
  exitCode: number;
  cwd: string;
}

export function isRunningOnAetherOsHost(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return (host === '127.0.0.1' || host === 'localhost') && window.location.port === '3411';
}

export async function launchNativeAetherApp(target: NativeAetherTarget): Promise<boolean> {
  if (!isRunningOnAetherOsHost()) return false;
  try {
    const res = await fetch('/api/launch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ target }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function launchRealWineExe(filePath: string): Promise<boolean> {
  if (!isRunningOnAetherOsHost()) return false;
  try {
    const res = await fetch('/api/launch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ target: 'wine_exe', path: filePath }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchRealTelemetry(): Promise<AetherSystemStatus | null> {
  if (!isRunningOnAetherOsHost()) return null;
  try {
    const res = await fetch('/api/system/telemetry');
    if (!res.ok) return null;
    return (await res.json()) as AetherSystemStatus;
  } catch {
    return null;
  }
}

export async function controlRealHardware(
  kind: 'wifi' | 'bluetooth' | 'volume' | 'mute' | 'brightness',
  value: boolean | number
): Promise<boolean> {
  if (!isRunningOnAetherOsHost()) return false;
  try {
    const res = await fetch('/api/hardware/control', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind, value }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function execRealCommand(command: string, cwd?: string): Promise<RealExecResponse | null> {
  if (!isRunningOnAetherOsHost()) return null;
  try {
    const res = await fetch('/api/exec', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ command, cwd }),
    });
    if (!res.ok) return null;
    return (await res.json()) as RealExecResponse;
  } catch {
    return null;
  }
}

export async function listRealDirectory(dirPath?: string): Promise<RealFsListResponse | null> {
  if (!isRunningOnAetherOsHost()) return null;
  try {
    const qs = dirPath ? `?path=${encodeURIComponent(dirPath)}` : '';
    const res = await fetch(`/api/fs/list${qs}`);
    if (!res.ok) return null;
    return (await res.json()) as RealFsListResponse;
  } catch {
    return null;
  }
}

export async function writeRealFile(dir: string, name: string, content: string): Promise<boolean> {
  if (!isRunningOnAetherOsHost()) return false;
  try {
    const res = await fetch('/api/fs/write', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dir, name, content }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
