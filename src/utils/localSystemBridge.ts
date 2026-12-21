export type NativeAetherTarget =
  | 'calamares'
  | 'terminal'
  | 'brave'
  | 'files'
  | 'settings'
  | 'security';

export interface AetherSystemStatus {
  hostname: string;
  kernel: string;
  ramUsedMb: number;
  ramTotalMb: number;
  diskFreeGb: number;
  ollamaActive: boolean;
  calamaresReady: boolean;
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

export async function fetchAetherSystemStatus(): Promise<AetherSystemStatus | null> {
  if (!isRunningOnAetherOsHost()) return null;
  try {
    const res = await fetch('/api/status');
    if (!res.ok) return null;
    return (await res.json()) as AetherSystemStatus;
  } catch {
    return null;
  }
}
