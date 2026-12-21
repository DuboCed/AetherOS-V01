import { OllamaConfig } from '../types/os';

export const DEFAULT_OLLAMA_CONFIG: OllamaConfig = {
  enabled: true,
  endpoint: 'http://127.0.0.1:11434',
  model: 'llama3.2',
  temperature: 0.4,
};

export const RECOMMENDED_OLLAMA_MODELS = [
  'llama3.2',
  'llama3.1:8b',
  'mistral',
  'qwen2.5:7b',
  'deepseek-r1:8b',
  'gemma3:4b',
  'codellama:7b',
];

/**
 * Strictly enforces local loopback Ollama endpoints only (prevents SSRF / exfiltration).
 */
export function sanitizeLocalOllamaEndpoint(raw: string): string | null {
  try {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
    const parsed = new URL(withProto);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    if (parsed.username || parsed.password) return null;

    const host = parsed.hostname.toLowerCase();
    const isLoopback = host === '127.0.0.1' || host === 'localhost' || host === '[::1]' || host === '::1';
    if (!isLoopback) return null;

    const port = parsed.port ? Number(parsed.port) : 11434;
    if (!Number.isInteger(port) || port < 1 || port > 65535) return null;

    const normalizedHost = host === '::1' ? '[::1]' : host;
    return `${parsed.protocol}//${normalizedHost}:${port}`;
  } catch {
    return null;
  }
}

export interface OllamaConnectionResult {
  ok: boolean;
  endpoint: string;
  models: string[];
  error?: string;
}

export async function checkOllamaConnection(rawEndpoint: string): Promise<OllamaConnectionResult> {
  const safeEndpoint = sanitizeLocalOllamaEndpoint(rawEndpoint);
  if (!safeEndpoint) {
    return {
      ok: false,
      endpoint: rawEndpoint,
      models: [],
      error: 'Adresse refusée : uniquement localhost ou 127.0.0.1 autorisé pour la sécurité locale.',
    };
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 3500);

  try {
    const res = await fetch(`${safeEndpoint}/api/tags`, {
      method: 'GET',
      signal: controller.signal,
    });
    if (!res.ok) {
      return {
        ok: false,
        endpoint: safeEndpoint,
        models: [],
        error: `Ollama a répondu avec le statut HTTP ${res.status}.`,
      };
    }
    const data = (await res.json()) as { models?: Array<{ name?: string }> };
    const models = Array.isArray(data.models)
      ? data.models.map((m) => String(m?.name || '').trim()).filter(Boolean)
      : [];
    return { ok: true, endpoint: safeEndpoint, models };
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    const originHint = typeof window !== 'undefined' ? window.location.origin : 'http://127.0.0.1:3411';
    return {
      ok: false,
      endpoint: safeEndpoint,
      models: [],
      error: isAbort
        ? `Délai dépassé : démarrez Ollama localement avec OLLAMA_ORIGINS="${originHint}" ollama serve.`
        : `Ollama local injoignable (vérifiez OLLAMA_ORIGINS="${originHint}" ollama serve sur le port 11434).`,
    };
  } finally {
    window.clearTimeout(timeout);
  }
}

export interface OllamaParsedAction {
  type: string;
  args: string[];
}

export function parseOllamaActions(rawText: string): {
  cleanText: string;
  parsedActions: OllamaParsedAction[];
} {
  const parsedActions: OllamaParsedAction[] = [];
  const cleanLines: string[] = [];

  for (const line of rawText.split('\n')) {
    const trimmed = line.trim();
    const match = trimmed.match(/^\[\[ACTION:([A-Z_]+)(?:\|(.+))?\]\]$/);
    if (match) {
      const type = match[1];
      const args = match[2] ? match[2].split('|').map((s) => s.trim()) : [];
      parsedActions.push({ type, args });
    } else {
      cleanLines.push(line);
    }
  }

  return {
    cleanText: cleanLines.join('\n').trim(),
    parsedActions,
  };
}

export interface AskOllamaParams {
  config: OllamaConfig;
  userPrompt: string;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  systemContext: {
    osName: string;
    activeUser: string;
    themeName: string;
    liveRamMb: number;
    wifiEnabled: boolean;
    bluetoothEnabled: boolean;
    volume: number;
    isMuted: boolean;
    brightness: number;
    nightLight: boolean;
    turboMode: boolean;
    activeWorkspace: number;
    openApps: string[];
    recentFiles: string[];
    nobaraStatus: string;
    snapshotCount: number;
  };
}

export async function askOllamaChat({
  config,
  userPrompt,
  history,
  systemContext,
}: AskOllamaParams): Promise<{ ok: boolean; reply: string; actions: OllamaParsedAction[]; error?: string }> {
  const safeEndpoint = sanitizeLocalOllamaEndpoint(config.endpoint);
  if (!safeEndpoint) {
    return {
      ok: false,
      reply: '',
      actions: [],
      error: 'Endpoint Ollama invalide (localhost/127.0.0.1 requis).',
    };
  }

  const systemPrompt = [
    `Tu es Lyra, l’assistante IA locale et futuriste intégrée à ${systemContext.osName} (propulsé par CD-Tech).`,
    `Tu réponds toujours en français clair, concis, précis et utile, sans jamais inventer que tu as fait une action sans émettre sa balise.`,
    `État en direct de l'OS :`,
    `- Utilisateur : ${systemContext.activeUser}`,
    `- Thème : ${systemContext.themeName} | RAM : ${systemContext.liveRamMb} Mo | Turbo : ${systemContext.turboMode ? 'ON' : 'OFF'}`,
    `- Wi-Fi : ${systemContext.wifiEnabled ? 'ON' : 'OFF'} | Bluetooth : ${systemContext.bluetoothEnabled ? 'ON' : 'OFF'} | Volume : ${systemContext.isMuted ? 'Muet' : systemContext.volume + '%'} | Luminosité : ${systemContext.brightness}% | Mode nocturne : ${systemContext.nightLight ? 'ON' : 'OFF'}`,
    `- Bureau virtuel : ${systemContext.activeWorkspace}/3 | Apps ouvertes : ${systemContext.openApps.join(', ') || 'aucune'}`,
    `- Fichiers récents : ${systemContext.recentFiles.join(', ') || 'aucun'} | Snapshots Btrfs : ${systemContext.snapshotCount}`,
    `- Sécurité Nobara : ${systemContext.nobaraStatus}`,
    ``,
    `Si l'utilisateur te demande d'exécuter une action système dans ${systemContext.osName}, ajoute UNE balise par ligne à la fin de ta réponse parmi :`,
    `[[ACTION:OPEN_APP|brave|outlook|files|editor|terminal|packages|xbox|studio|monitor|devmgr|booster|control|crystaldisk|hwinfo|runtime|utilities|builder|welcome]]`,
    `[[ACTION:CLOSE_APP|<appId>]]`,
    `[[ACTION:THEME|macos-cyber-glass|cyberpunk-2077|cyber-monolith]]`,
    `[[ACTION:VOLUME|<0-100>]]`,
    `[[ACTION:BRIGHTNESS|<35-100>]]`,
    `[[ACTION:NIGHT_LIGHT|on|off]]`,
    `[[ACTION:WIFI|on|off]]`,
    `[[ACTION:BLUETOOTH|on|off]]`,
    `[[ACTION:TURBO|on|off]]`,
    `[[ACTION:WORKSPACE|1|2|3]]`,
    `[[ACTION:LOCK_SESSION]]`,
    `[[ACTION:BTRFS_SNAPSHOT|<nom_court>]]`,
    `[[ACTION:NOBARA_UPDATE]]`,
    `[[ACTION:LYRA_UPDATE]]`,
    `[[ACTION:CREATE_FILE|<nom_fichier.md>|<contenu>]]`,
  ].join('\n');

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 35000);

  try {
    const res = await fetch(`${safeEndpoint}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        model: config.model || 'llama3.2',
        stream: false,
        options: {
          temperature: config.temperature,
        },
        messages: [
          { role: 'system', content: systemPrompt },
          ...history.slice(-8),
          { role: 'user', content: userPrompt },
        ],
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      return {
        ok: false,
        reply: '',
        actions: [],
        error: `Ollama HTTP ${res.status}${errText ? ` : ${errText.slice(0, 120)}` : ''}`,
      };
    }

    const data = (await res.json()) as { message?: { content?: string } };
    const rawReply = data?.message?.content?.trim() || '';
    if (!rawReply) {
      return { ok: false, reply: '', actions: [], error: 'Réponse vide reçue d’Ollama.' };
    }

    const { cleanText, parsedActions } = parseOllamaActions(rawReply);
    return {
      ok: true,
      reply: cleanText || 'Instruction exécutée via Ollama.',
      actions: parsedActions,
    };
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return {
      ok: false,
      reply: '',
      actions: [],
      error: isAbort
        ? 'Ollama a mis trop de temps à répondre (timeout 35 s).'
        : 'Impossible de contacter le serveur Ollama local.',
    };
  } finally {
    window.clearTimeout(timeout);
  }
}

/**
 * Cryptographic SHA-256 PIN hashing using Web Crypto API (no plaintext PIN persistence).
 */
export async function hashPinSha256(pin: string): Promise<string> {
  const salted = `aetheros-cdtech-pin-v1:${pin.trim()}`;
  const encoded = new TextEncoder().encode(salted);
  const digest = await window.crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
