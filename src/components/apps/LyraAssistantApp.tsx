import React, { useEffect, useRef, useState } from 'react';
import {
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Sparkles,
  CheckCircle2,
  Cpu,
  Trash2,
  Zap,
  Terminal,
  Palette,
  Sliders,
  ShieldCheck,
  RefreshCw,
  Radio,
  Server,
  Copy,
  Check,
  Lock,
  HardDrive,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  AppId,
  AutoUpdateState,
  DistroConfig,
  HybridPackage,
  OllamaConfig,
  OSThemeState,
  SnapSide,
  SystemProcess,
  ThemePresetId,
  UserProfileId,
  VfsNode,
  WindowInstance,
} from '../../types/os';
import { THEME_PRESETS } from '../../data/initialOSData';
import { loadPersistedState, savePersistedState } from '../../utils/osStorage';
import {
  askOllamaChat,
  OllamaParsedAction,
  RECOMMENDED_OLLAMA_MODELS,
  sanitizeLocalOllamaEndpoint,
} from '../../utils/ollamaClient';

export interface LyraExecutedAction {
  label: string;
  detail: string;
}

export interface LyraMessage {
  id: string;
  role: 'user' | 'lyra';
  text: string;
  timestamp: string;
  actions?: LyraExecutedAction[];
  engineLabel?: string;
}

export interface LyraSystemActions {
  openApp: (id: AppId) => void;
  closeApp: (id: AppId) => void;
  closeAllApps: (exceptId?: AppId) => void;
  snapApp: (id: AppId, snap: SnapSide) => void;
  applyThemePreset: (presetId: ThemePresetId) => void;
  updateTheme: (partial: Partial<OSThemeState>) => void;
  setVolume: (val: number) => void;
  setMuted: (muted: boolean) => void;
  setBrightness: (val: number) => void;
  setNightLight: (next: boolean) => void;
  setWifi: (next: boolean) => void;
  setBluetooth: (next: boolean) => void;
  setTurbo: (next: boolean) => void;
  setWorkspace: (ws: number) => void;
  createFile: (name: string, folder: string, content: string) => void;
  togglePackage: (query: string) => boolean;
  launchExe: (exeName: string) => void;
  renameOs: (newName: string) => void;
  triggerUefiReboot: () => void;
  applyHardwarePreset: (preset: 'gaming' | 'developer' | 'enterprise') => void;
  runNobaraUpdate: () => void;
  runLyraUpdate: () => void;
  updateAutoUpdateConfig: (partial: Partial<AutoUpdateState>) => void;
  lockSession: () => void;
  createBtrfsSnapshot: (label?: string, reason?: 'manual' | 'nobara-auto' | 'lyra') => void;
  restoreLatestSnapshot: () => boolean;
  openNotifications: () => void;
}

interface LyraAssistantAppProps {
  osName: string;
  activeUser: UserProfileId;
  themeState: OSThemeState;
  distroConfig: DistroConfig;
  windows: WindowInstance[];
  vfs: VfsNode[];
  packages: HybridPackage[];
  processes: SystemProcess[];
  wifiEnabled: boolean;
  bluetoothEnabled: boolean;
  volume: number;
  isMuted: boolean;
  brightness: number;
  nightLight: boolean;
  turboMode: boolean;
  activeWorkspace: number;
  liveRamMb: number;
  snapshotCount: number;
  autoUpdateState: AutoUpdateState;
  isUpdatingNobara: boolean;
  isUpdatingLyra: boolean;
  wakeWordEnabled: boolean;
  wakeWordArmed: boolean;
  wakeWordStatus: string;
  onToggleWakeWord: () => void;
  pendingVoiceCommand?: { id: number; text: string } | null;
  onConsumeVoiceCommand?: () => void;
  ollamaConfig: OllamaConfig;
  onUpdateOllamaConfig: (partial: Partial<OllamaConfig>) => void;
  ollamaConnected: boolean;
  ollamaModels: string[];
  ollamaError: string | null;
  isCheckingOllama: boolean;
  onTestOllama: (overrideEndpoint?: string) => Promise<boolean>;
  actions: LyraSystemActions;
}

const APP_SYNONYMS: { id: AppId; label: string; patterns: string[] }[] = [
  { id: 'brave', label: 'Brave Browser', patterns: ['brave', 'navigateur', 'internet', 'web'] },
  { id: 'outlook', label: 'Microsoft Outlook', patterns: ['outlook', 'mail', 'email', 'courrier', 'messagerie'] },
  { id: 'files', label: 'Explorateur de fichiers', patterns: ['explorateur', 'fichiers', 'dossiers', 'btrfs', 'disque c'] },
  { id: 'editor', label: 'Visual Studio Code', patterns: ['vs code', 'vscode', 'code', 'éditeur', 'editeur', 'ide'] },
  { id: 'terminal', label: 'Terminal Unifié', patterns: ['terminal', 'console', 'cmd', 'powershell', 'bash', 'shell'] },
  { id: 'packages', label: 'Aether Store', patterns: ['store', 'logithèque', 'logitheque', 'boutique', 'magasin', 'paquets'] },
  { id: 'xbox', label: 'Xbox Game Pass', patterns: ['xbox', 'game pass', 'gamepass', 'cloud gaming'] },
  { id: 'studio', label: 'Paramètres Système', patterns: ['paramètres', 'parametres', 'réglages', 'reglages', 'settings', 'configuration'] },
  { id: 'monitor', label: 'Gestionnaire des tâches', patterns: ['gestionnaire des tâches', 'gestionnaire de tâches', 'gestionnaire des taches', 'tâches', 'taches', 'processus', 'moniteur'] },
  { id: 'devmgr', label: 'Gestionnaire de périphériques', patterns: ['périphériques', 'peripheriques', 'pilotes', 'drivers', 'devmgmt', 'matériel', 'materiel'] },
  { id: 'booster', label: 'Optimiseur Turbo', patterns: ['booster', 'optimiseur', 'nettoyage', 'nettoyeur', 'performances'] },
  { id: 'control', label: 'Aether Defender & Disques', patterns: ['defender', 'antivirus', 'sécurité', 'securite', 'disques', 'trim'] },
  { id: 'crystaldisk', label: 'CrystalDiskInfo', patterns: ['crystaldisk', 'crystal', 'smart', 'ssd'] },
  { id: 'hwinfo', label: 'HWiNFO64', patterns: ['hwinfo', 'sondes', 'températures', 'temperatures', 'capteurs'] },
  { id: 'runtime', label: 'Exécuteur .EXE & Linux', patterns: ['exécuteur', 'executeur', 'runtime', 'proton', 'wine'] },
  { id: 'utilities', label: 'Utilitaires (Calculatrice & Notes)', patterns: ['utilitaires', 'calculatrice', 'bloc-notes', 'bloc notes', 'notes', 'presse-papiers'] },
  { id: 'builder', label: 'Créateur d’ISO Bootable', patterns: ['iso', 'ventoy', 'usb', 'bootable', 'créateur iso', 'createur iso'] },
  { id: 'welcome', label: 'Accueil & Migration', patterns: ['accueil', 'bienvenue', 'migration'] },
];

function nowTime(): string {
  return new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

function normalizeFr(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function safeEvalArithmetic(expr: string): number | null {
  const cleaned = expr
    .replace(/,/g, '.')
    .replace(/x|×/gi, '*')
    .replace(/÷/g, '/')
    .replace(/\s+/g, '');
  if (!cleaned || cleaned.length > 60 || !/^[0-9+\-*/().]+$/.test(cleaned)) return null;

  let pos = 0;
  let depth = 0;

  const parseExpression = (): number | null => {
    let left = parseTerm();
    if (left === null) return null;
    while (pos < cleaned.length && (cleaned[pos] === '+' || cleaned[pos] === '-')) {
      const op = cleaned[pos++];
      const right = parseTerm();
      if (right === null) return null;
      left = op === '+' ? left + right : left - right;
    }
    return left;
  };

  const parseTerm = (): number | null => {
    let left = parseFactor();
    if (left === null) return null;
    while (pos < cleaned.length && (cleaned[pos] === '*' || cleaned[pos] === '/')) {
      const op = cleaned[pos++];
      const right = parseFactor();
      if (right === null) return null;
      if (op === '/' && right === 0) return null;
      left = op === '*' ? left * right : left / right;
    }
    return left;
  };

  const parseFactor = (): number | null => {
    if (cleaned[pos] === '+') {
      pos++;
      return parseFactor();
    }
    if (cleaned[pos] === '-') {
      pos++;
      const val = parseFactor();
      return val === null ? null : -val;
    }
    if (cleaned[pos] === '(') {
      if (++depth > 20) return null;
      pos++;
      const val = parseExpression();
      if (val === null || cleaned[pos] !== ')') return null;
      pos++;
      depth--;
      return val;
    }
    const start = pos;
    let dots = 0;
    while (pos < cleaned.length && ((cleaned[pos] >= '0' && cleaned[pos] <= '9') || cleaned[pos] === '.')) {
      if (cleaned[pos] === '.') dots++;
      pos++;
    }
    if (pos === start || dots > 1) return null;
    const num = Number(cleaned.slice(start, pos));
    return Number.isFinite(num) ? num : null;
  };

  const result = parseExpression();
  if (result === null || pos !== cleaned.length || !Number.isFinite(result)) return null;
  return Math.round(result * 10000) / 10000;
}

export const LyraAssistantApp: React.FC<LyraAssistantAppProps> = ({
  osName,
  activeUser,
  themeState,
  distroConfig,
  windows,
  vfs,
  packages,
  processes,
  wifiEnabled,
  bluetoothEnabled,
  volume,
  isMuted,
  brightness,
  nightLight,
  turboMode,
  activeWorkspace,
  liveRamMb,
  snapshotCount,
  autoUpdateState,
  isUpdatingNobara,
  isUpdatingLyra,
  wakeWordEnabled,
  wakeWordArmed,
  wakeWordStatus,
  onToggleWakeWord,
  pendingVoiceCommand,
  onConsumeVoiceCommand,
  ollamaConfig,
  onUpdateOllamaConfig,
  ollamaConnected,
  ollamaModels,
  ollamaError,
  isCheckingOllama,
  onTestOllama,
  actions,
}) => {
  const osShort = osName.split(' ')[0] || 'AetherOS';

  const initialGreeting: LyraMessage = {
    id: 'lyra-welcome',
    role: 'lyra',
    timestamp: nowTime(),
    text: `Bonjour ${activeUser === 'guest' ? 'Invité' : 'Cédric'}. Je suis Lyra (${autoUpdateState.lyraModelVersion}), l’IA locale auto-actualisée de ${osShort} (propulsé par CD-Tech), désormais reliée nativement à Ollama local (${ollamaConfig.model}). Dites « Lyra » ou tapez vos commandes système, snapshots Btrfs ou questions IA.`,
  };

  const [messages, setMessages] = useState<LyraMessage[]>(() =>
    loadPersistedState<LyraMessage[]>('lyra_messages', [initialGreeting])
  );
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [showOllamaPanel, setShowOllamaPanel] = useState(false);
  const [endpointDraft, setEndpointDraft] = useState(ollamaConfig.endpoint);
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [voiceReplyEnabled, setVoiceReplyEnabled] = useState<boolean>(() =>
    loadPersistedState('lyra_voice_reply', false)
  );
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const lastConsumedVoiceIdRef = useRef<number | null>(null);

  useEffect(() => {
    setEndpointDraft(ollamaConfig.endpoint);
  }, [ollamaConfig.endpoint]);

  useEffect(() => {
    savePersistedState('lyra_messages', messages.slice(-40));
  }, [messages]);

  useEffect(() => {
    savePersistedState('lyra_voice_reply', voiceReplyEnabled);
  }, [voiceReplyEnabled]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isThinking]);

  const speakFrench = (text: string, force = false) => {
    if ((!voiceReplyEnabled && !force) || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'fr-FR';
      utter.rate = 1.06;
      utter.pitch = 1.08;
      const voices = window.speechSynthesis.getVoices();
      const frFemale = voices.find(
        (v) =>
          v.lang.toLowerCase().startsWith('fr') &&
          /amelie|amélie|aurelie|aurélie|marie|julie|claire|denise|hortense|google français/i.test(v.name)
      );
      if (frFemale) utter.voice = frFemale;
      window.speechSynthesis.speak(utter);
    } catch {
      // ignore if speech synthesis unavailable
    }
  };

  const executeSingleClause = (
    rawClause: string,
    executed: LyraExecutedAction[],
    responses: string[]
  ) => {
    const raw = rawClause.trim();
    if (!raw) return;
    const norm = normalizeFr(raw);

    // 1. Date / Time
    if (/(quelle heure|l'heure|heure est-il)/.test(norm)) {
      const t = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
      responses.push(`Il est actuellement ${t}.`);
      executed.push({ label: 'Horloge système', detail: t });
      return;
    }
    if (/(quelle date|quel jour|date d'aujourd)/.test(norm)) {
      const d = new Date().toLocaleDateString('fr-FR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
      responses.push(`Nous sommes le ${d}.`);
      executed.push({ label: 'Calendrier local', detail: d });
      return;
    }

    // 2. Rename OS
    const renameMatch = raw.match(/(?:renomme|nomme|appelle)\s+(?:l['’]os|le syst[eè]me|aetheros)\s+(?:en\s+)?(.+)/i);
    if (renameMatch && renameMatch[1]) {
      const nextName = renameMatch[1].replace(/["'«»]/g, '').trim();
      if (nextName.length >= 2) {
        actions.renameOs(nextName);
        executed.push({ label: 'Nom du système', detail: nextName });
        responses.push(`J’ai renommé le système en « ${nextName} ».`);
        return;
      }
    }

    // 3. UEFI Boot Preview / Reboot
    if (/(redemarre|reboot|boot|uefi|logo cd-tech|ecran de demarrage)/.test(norm)) {
      actions.triggerUefiReboot();
      executed.push({ label: 'Amorçage UEFI', detail: 'AetherOS propulsé par CD-Tech' });
      responses.push('Je lance la séquence d’amorçage UEFI avec le logo AetherOS & CD-Tech.');
      return;
    }

    // 3b. Automatic System Updates (Nobara Security) & Lyra AI Self-Updates
    if (/(mise a jour|mises a jour|mets a jour|mettre a jour|maj|update|nobara-sync|correctif|securite nobara)/.test(norm)) {
      const mentionsLyra = /(lyra|ia|modele|neural|toi)/.test(norm);
      const mentionsSystem = /(systeme|nobara|securite|os|noyau|toutes|tout|pc)/.test(norm) || !mentionsLyra;

      if (/(desactive|coupe|stop|arrete).*automatique/.test(norm)) {
        actions.updateAutoUpdateConfig({ nobaraAutoSecurity: false, lyraAutoUpdate: false });
        executed.push({ label: 'MàJ Automatiques', detail: 'Mises en pause' });
        responses.push('J’ai mis en pause les mises à jour automatiques Nobara et Lyra.');
        return;
      }
      if (/(active|demarre).*automatique/.test(norm)) {
        actions.updateAutoUpdateConfig({ nobaraAutoSecurity: true, lyraAutoUpdate: true });
        executed.push({ label: 'MàJ Automatiques', detail: 'Nobara Sécurité + Lyra IA actives' });
        responses.push('Mises à jour automatiques de sécurité Nobara Linux et mises à jour régulières de Lyra IA activées.');
        return;
      }

      if (mentionsSystem) {
        actions.runNobaraUpdate();
        executed.push({
          label: 'Sécurité Nobara Auto',
          detail: 'nobara-sync + snapshot Btrfs en cours',
        });
      }
      if (mentionsLyra) {
        actions.runLyraUpdate();
        executed.push({
          label: 'Lyra Neural Update',
          detail: 'Pack local CD-Tech vérifié',
        });
      }
      responses.push(
        mentionsSystem && mentionsLyra
          ? 'Je lance immédiatement la synchronisation de sécurité Nobara Linux (avec snapshot Btrfs) ainsi que la mise à jour de mon moteur local Lyra.'
          : mentionsLyra
            ? 'Je vérifie et installe la dernière mise à jour signée CD-Tech de mon moteur local Lyra.'
            : 'Je lance la vérification et l’installation automatique des correctifs de sécurité Nobara Linux (nobara-sync + dnf5 security).'
      );
      return;
    }

    // 4. Theme Switching (macOS Cyberpunk, Cyberpunk 2077, Clair/Sombre, Tiling/Flottant, Taskbar)
    if (/(macos|mac os|tahoe|apple|liquid glass)/.test(norm)) {
      actions.applyThemePreset('macos-cyber-glass');
      executed.push({ label: 'Thème appliqué', detail: 'macOS Liquid Glass × Cyberpunk 2077' });
      responses.push('Thème macOS Liquid Glass × Cyberpunk 2077 activé avec feux tricolores néon et dock verre liquide.');
      return;
    }
    if (/(theme cyberpunk|night city|cyberpunk 2077)/.test(norm)) {
      actions.applyThemePreset('cyberpunk-2077');
      executed.push({ label: 'Thème appliqué', detail: 'Cyberpunk Night City (Néon HUD)' });
      responses.push('Thème Cyberpunk Night City restauré.');
      return;
    }
    if (/(monolithe|carbone)/.test(norm)) {
      actions.applyThemePreset('cyber-monolith');
      executed.push({ label: 'Thème appliqué', detail: 'Monolithe Carbone' });
      responses.push('Thème Monolithe Carbone activé.');
      return;
    }
    if (/(mode clair|theme clair|daylight|lumineux)/.test(norm)) {
      actions.updateTheme({ darkMode: false });
      executed.push({ label: 'Apparence', detail: 'Mode Clair activé' });
      responses.push('Passage en mode clair effectué.');
      return;
    }
    if (/(mode sombre|theme sombre|dark mode)/.test(norm)) {
      actions.updateTheme({ darkMode: true });
      executed.push({ label: 'Apparence', detail: 'Mode Sombre activé' });
      responses.push('Passage en mode sombre effectué.');
      return;
    }
    if (/(auto-tiling|tiling|pavage)/.test(norm)) {
      actions.updateTheme({ layoutMode: 'tiling' });
      executed.push({ label: 'Fenêtres', detail: 'Auto-Tiling Hyprland actif' });
      responses.push('Pavage automatique des fenêtres activé.');
      return;
    }
    if (/(mode flottant|fenetres flottantes)/.test(norm)) {
      actions.updateTheme({ layoutMode: 'floating' });
      executed.push({ label: 'Fenêtres', detail: 'Mode Flottant activé' });
      responses.push('Mode fenêtres flottantes restauré.');
      return;
    }
    if (/barre des taches|dock/.test(norm)) {
      if (/verrouill/.test(norm) && !/deverrouill/.test(norm)) {
        actions.updateTheme({ taskbarLocked: true });
        executed.push({ label: 'Barre des tâches', detail: 'Verrouillée' });
        responses.push('Barre des tâches verrouillée.');
        return;
      }
      if (/deverrouill|libere/.test(norm)) {
        actions.updateTheme({ taskbarLocked: false });
        executed.push({ label: 'Barre des tâches', detail: 'Déverrouillée' });
        responses.push('Barre des tâches déverrouillée.');
        return;
      }
      if (/haut/.test(norm)) {
        actions.updateTheme({ taskbarPosition: 'top', taskbarLocked: false });
        executed.push({ label: 'Barre des tâches', detail: 'Position : Haut' });
        responses.push('Barre des tâches déplacée en haut.');
        return;
      }
      if (/gauche/.test(norm)) {
        actions.updateTheme({ taskbarPosition: 'left', taskbarLocked: false });
        executed.push({ label: 'Barre des tâches', detail: 'Position : Gauche' });
        responses.push('Barre des tâches déplacée à gauche.');
        return;
      }
      if (/droite/.test(norm)) {
        actions.updateTheme({ taskbarPosition: 'right', taskbarLocked: false });
        executed.push({ label: 'Barre des tâches', detail: 'Position : Droite' });
        responses.push('Barre des tâches déplacée à droite.');
        return;
      }
      if (/bas/.test(norm)) {
        actions.updateTheme({ taskbarPosition: 'bottom', taskbarLocked: false });
        executed.push({ label: 'Barre des tâches', detail: 'Position : Bas' });
        responses.push('Barre des tâches replacée en bas.');
        return;
      }
    }

    // 5. Hardware: Volume, Mute, Brightness, Night Light, Wi-Fi, Bluetooth
    if (/(coupe le son|muet|mute|silence)/.test(norm)) {
      actions.setMuted(true);
      executed.push({ label: 'Audio PipeWire', detail: 'Muet (0%)' });
      responses.push('Son coupé.');
      return;
    }
    if (/(remets le son|reactive le son|unmute)/.test(norm)) {
      actions.setMuted(false);
      executed.push({ label: 'Audio PipeWire', detail: `Activé (${volume}%)` });
      responses.push(`Son réactivé à ${volume}%.`);
      return;
    }
    if (/(volume|son)/.test(norm)) {
      const numMatch = norm.match(/(\d{1,3})/);
      if (numMatch) {
        const target = Math.max(0, Math.min(100, Number(numMatch[1])));
        actions.setMuted(target === 0);
        actions.setVolume(target);
        executed.push({ label: 'Audio PipeWire', detail: `${target}%` });
        responses.push(`Volume réglé sur ${target}%.`);
        return;
      }
      if (/(monte|augmente|plus fort)/.test(norm)) {
        const next = Math.min(100, volume + 15);
        actions.setMuted(false);
        actions.setVolume(next);
        executed.push({ label: 'Audio PipeWire', detail: `${next}%` });
        responses.push(`Volume augmenté à ${next}%.`);
        return;
      }
      if (/(baisse|diminue|moins fort)/.test(norm)) {
        const next = Math.max(0, volume - 15);
        actions.setVolume(next);
        executed.push({ label: 'Audio PipeWire', detail: `${next}%` });
        responses.push(`Volume baissé à ${next}%.`);
        return;
      }
    }
    if (/(luminosite|ecran)/.test(norm)) {
      const numMatch = norm.match(/(\d{1,3})/);
      if (numMatch) {
        const target = Math.max(35, Math.min(100, Number(numMatch[1])));
        actions.setBrightness(target);
        executed.push({ label: 'Luminosité DDC/CI', detail: `${target}%` });
        responses.push(`Luminosité réglée à ${target}%.`);
        return;
      }
      if (/(baisse|diminue)/.test(norm)) {
        const next = Math.max(35, brightness - 15);
        actions.setBrightness(next);
        executed.push({ label: 'Luminosité DDC/CI', detail: `${next}%` });
        responses.push(`Luminosité réduite à ${next}%.`);
        return;
      }
      if (/(augmente|monte|max)/.test(norm)) {
        const next = Math.min(100, brightness + 15);
        actions.setBrightness(next);
        executed.push({ label: 'Luminosité DDC/CI', detail: `${next}%` });
        responses.push(`Luminosité augmentée à ${next}%.`);
        return;
      }
    }
    if (/(mode nocturne|lumiere bleue|night light|filtre chaud)/.test(norm)) {
      const turnOff = /(desactive|coupe|eteins|off|stop)/.test(norm);
      actions.setNightLight(!turnOff);
      executed.push({ label: 'Mode Nocturne', detail: !turnOff ? 'Activé (3800K)' : 'Désactivé' });
      responses.push(!turnOff ? 'Mode nocturne 3800K activé.' : 'Mode nocturne désactivé.');
      return;
    }
    if (/wi-?fi/.test(norm)) {
      const turnOff = /(desactive|coupe|eteins|off)/.test(norm);
      actions.setWifi(!turnOff);
      executed.push({ label: 'Wi-Fi 6E', detail: !turnOff ? 'Activé' : 'Désactivé' });
      responses.push(!turnOff ? 'Wi-Fi 6E activé.' : 'Wi-Fi désactivé.');
      return;
    }
    if (/bluetooth/.test(norm)) {
      const turnOff = /(desactive|coupe|eteins|off)/.test(norm);
      actions.setBluetooth(!turnOff);
      executed.push({ label: 'Bluetooth 5.4', detail: !turnOff ? 'Activé' : 'Désactivé' });
      responses.push(!turnOff ? 'Bluetooth 5.4 activé.' : 'Bluetooth désactivé.');
      return;
    }

    // 6. Turbo Mode / System Optimization / Gaming Profile
    if (/(turbo|optimis|boost|nettoie la ram|libere la ram|accelere)/.test(norm)) {
      const turnOff = /(desactive|coupe|arrete|off)/.test(norm);
      actions.setTurbo(!turnOff);
      executed.push({
        label: 'Moteur Turbo',
        detail: !turnOff ? 'Activé (-110 Mo RAM · Latence minimale)' : 'Désactivé',
      });
      responses.push(
        !turnOff
          ? 'Mode Turbo activé : 110 Mo de RAM libérés et priorités CPU/GPU optimisées.'
          : 'Mode Turbo désactivé.'
      );
      return;
    }
    if (/profil gaming/.test(norm)) {
      actions.applyHardwarePreset('gaming');
      executed.push({ label: 'Profil OS', detail: 'Gaming & DirectX 12' });
      responses.push('Profil Gaming & DirectX 12 appliqué.');
      return;
    }
    if (/profil dev|developpeur/.test(norm)) {
      actions.applyHardwarePreset('developer');
      executed.push({ label: 'Profil OS', detail: 'Développeur & Tiling' });
      responses.push('Profil Développeur Workstation appliqué.');
      return;
    }

    // 7. Virtual Workspaces
    const wsMatch = norm.match(/bureau\s*(?:virtuel\s*)?([1-3])/);
    if (wsMatch) {
      const ws = Number(wsMatch[1]);
      actions.setWorkspace(ws);
      executed.push({ label: 'Bureau Virtuel', detail: `Bureau ${ws}/3` });
      responses.push(`Basculé sur le Bureau Virtuel ${ws}.`);
      return;
    }

    // 8. Create File / Note in VFS
    const createFileMatch = raw.match(
      /(?:cr[eé]e|nouveau|nouvelle)\s+(?:un\s+|une\s+)?(?:fichier|document|note)\s+([^\s:]+)(?:\s*(?::|avec|contenant)\s*(.+))?/i
    );
    if (createFileMatch && createFileMatch[1]) {
      let fileName = createFileMatch[1].replace(/["'«»]/g, '').trim();
      if (!fileName.includes('.')) fileName += '.txt';
      const body =
        createFileMatch[2]?.trim() ||
        `# ${fileName}\nCréé localement par Lyra AI sur ${osName} le ${new Date().toLocaleString('fr-FR')}.\n`;
      actions.createFile(fileName, '/home/cedric/Documents', body);
      executed.push({ label: 'Fichier Btrfs créé', detail: `/home/cedric/Documents/${fileName}` });
      responses.push(`Fichier « ${fileName} » créé et synchronisé dans Documents.`);
      return;
    }

    // 9. Install Package from Aether Store
    const installMatch = norm.match(/(?:installe|telecharge)\s+([a-z0-9.\-_]+)/);
    if (installMatch && installMatch[1]) {
      const target = installMatch[1];
      const ok = actions.togglePackage(target);
      if (ok) {
        executed.push({ label: 'Aether Store', detail: `Paquet « ${target} » traité` });
        responses.push(`Action effectuée sur le paquet « ${target} » dans Aether Store.`);
      } else {
        actions.openApp('packages');
        executed.push({ label: 'Aether Store', detail: 'Ouvert pour recherche' });
        responses.push(`Je n’ai pas trouvé « ${target} » directement ; j’ouvre Aether Store pour vous.`);
      }
      return;
    }

    // 10. Run .exe directly
    const exeMatch = raw.match(/([a-zA-Z0-9_\-.]+\.exe)/i);
    if (exeMatch) {
      actions.launchExe(exeMatch[1]);
      executed.push({ label: 'Pont Win32 Proton', detail: `Exécution de ${exeMatch[1]}` });
      responses.push(`Exécution de « ${exeMatch[1]} » lancée via le pont DirectX 12 / Proton-GE.`);
      return;
    }

    // 11. Close All / Close Specific App
    if (/(ferme tout|ferme toutes les fenetres|nettoie le bureau|affiche le bureau)/.test(norm)) {
      actions.closeAllApps('lyra');
      executed.push({ label: 'Gestion Fenêtres', detail: 'Autres fenêtres fermées' });
      responses.push('J’ai fermé toutes les autres fenêtres pour dégager votre bureau.');
      return;
    }
    if (/^(ferme|quitte)\s+/.test(norm)) {
      const found = APP_SYNONYMS.find((app) => app.patterns.some((p) => norm.includes(normalizeFr(p))));
      if (found) {
        actions.closeApp(found.id);
        executed.push({ label: 'Fenêtre fermée', detail: found.label });
        responses.push(`${found.label} fermé.`);
        return;
      }
    }

    // 12. Open / Launch Any System Application
    const matchedApp = APP_SYNONYMS.find((app) =>
      app.patterns.some((p) => norm.includes(normalizeFr(p)))
    );
    if (matchedApp && /(ouvre|lance|demarre|affiche|montre|va dans|aller)/.test(norm)) {
      actions.openApp(matchedApp.id);
      executed.push({ label: 'Application lancée', detail: matchedApp.label });
      responses.push(`J’ouvre ${matchedApp.label}.`);
      return;
    }

    // 13. Full System Diagnostic / Status Report
    if (/(diagnostic|etat du systeme|statut|resume|sante|combien de ram|infos pc)/.test(norm)) {
      const openCount = windows.filter((w) => w.isOpen && !w.isMinimized).length;
      const installedCount = packages.filter((p) => p.installed).length;
      const diag = `Diagnostic ${osName} : RAM utilisée ${liveRamMb} Mo (Mode Turbo ${turboMode ? 'actif' : 'inactif'}), ${processes.length} processus actifs, ${openCount} fenêtre(s) ouverte(s), ${installedCount} paquets installés, Wi-Fi ${wifiEnabled ? 'connecté' : 'coupé'}, Bluetooth ${bluetoothEnabled ? 'actif' : 'coupé'}, Volume ${isMuted ? 'muet' : `${volume}%`}, Bureau ${activeWorkspace}/3.`;
      executed.push({ label: 'Diagnostic Système', detail: `${liveRamMb} Mo RAM · ${processes.length} tâches` });
      responses.push(diag);
      return;
    }

    // 14. List VFS Files
    if (/(liste.*fichiers|mes fichiers|mes documents)/.test(norm)) {
      const files = vfs.filter((n) => n.type === 'file').slice(0, 6).map((f) => f.name);
      executed.push({ label: 'Système Btrfs', detail: `${vfs.length} nœuds indexés` });
      responses.push(`Voici vos fichiers récents : ${files.join(', ')}.`);
      return;
    }

    // 15. Fast Local Math Calculation
    const mathExtract = raw.replace(/^(?:calcule|combien font|combien fait|=)\s*/i, '').trim();
    if (/[0-9]/.test(mathExtract) && /[+\-*/×÷]/.test(mathExtract)) {
      const ans = safeEvalArithmetic(mathExtract);
      if (ans !== null) {
        executed.push({ label: 'Calcul Local', detail: `${mathExtract} = ${ans}` });
        responses.push(`Le résultat de ${mathExtract} est ${ans}.`);
        return;
      }
    }

    // 16. Fallback if user directly named an app without "ouvre"
    if (matchedApp) {
      actions.openApp(matchedApp.id);
      executed.push({ label: 'Application lancée', detail: matchedApp.label });
      responses.push(`Je vous ouvre ${matchedApp.label}.`);
      return;
    }

    // 17. Session Lock, Real Btrfs Snapshots, Notification Center & Ollama Connection
    if (/(verrouille.*(?:pc|ordinateur|session|ecran)|ecran de verrouillage|lock screen)/.test(norm)) {
      actions.lockSession();
      executed.push({ label: 'Sécurité Session', detail: 'Écran verrouillé (SHA-256)' });
      responses.push('Je verrouille immédiatement votre session AetherOS.');
      return;
    }

    if (/(snapshot|instantan|point de restauration|sauvegarde btrfs|sauvegarde.*os)/.test(norm)) {
      if (/(restaure|rollback|revenir|retour)/.test(norm)) {
        const ok = actions.restoreLatestSnapshot();
        executed.push({
          label: 'Restauration Btrfs',
          detail: ok ? 'Dernier snapshot appliqué (0,2 s)' : 'Aucun snapshot trouvé',
        });
        responses.push(
          ok
            ? 'J’ai restauré le dernier snapshot Btrfs : votre thème, vos fichiers et vos réglages système sont revenus à cet état.'
            : 'Aucun snapshot Btrfs n’est encore enregistré. Dites « Crée un snapshot Btrfs » pour créer votre premier point de sauvegarde.'
        );
        return;
      }
      actions.createBtrfsSnapshot('Snapshot Lyra IA', 'lyra');
      executed.push({ label: 'Snapshot Btrfs CoW', detail: 'État complet OS sauvegardé' });
      responses.push('Snapshot Btrfs complet créé en 0,2 s (thème, fichiers VFS, paquets et réglages sauvegardés).');
      return;
    }

    if (/(notification|historique.*alerte|alertes systeme)/.test(norm)) {
      actions.openNotifications();
      executed.push({ label: 'Notifications', detail: 'Centre de notifications ouvert' });
      responses.push('J’ouvre le Centre de Notifications persistant.');
      return;
    }

    if (/(teste|verifie|connecte|configure)\s+ollama/.test(norm)) {
      setShowOllamaPanel(true);
      void onTestOllama();
      executed.push({ label: 'Pont Ollama', detail: `${ollamaConfig.endpoint} (${ollamaConfig.model})` });
      responses.push(`Je vérifie la connexion à votre serveur Ollama local sur ${ollamaConfig.endpoint}.`);
      return;
    }

    // 18. AI Engine / Architecture Info & Wake Word Toggle
    if (/(quelle base|quel modele|quel moteur|comment tu fonctionne|ton moteur|ta base)/.test(norm)) {
      responses.push(
        ollamaConnected
          ? `Je fonctionne en mode hybride 100 % local : moteur NLU déterministe CD-Tech pour les commandes système instantanées + serveur Ollama local connecté sur ${ollamaConfig.endpoint} avec le modèle « ${ollamaConfig.model} ». Zéro cloud, zéro télémétrie.`
          : `Je fonctionne sur un moteur local déterministe CD-Tech (NLU français natif, zéro cloud, zéro télémétrie) et je suis prête à me relier à votre serveur Ollama local (${ollamaConfig.endpoint} · modèle ${ollamaConfig.model}). Cliquez sur le bouton « Ollama » dans mon en-tête pour tester ou configurer la connexion.`
      );
      executed.push({
        label: 'Architecture IA',
        detail: ollamaConnected ? `NLU + Ollama (${ollamaConfig.model})` : 'NLU Local · Prêt pour Ollama',
      });
      return;
    }

    if (/(reveil vocal|ecoute vocale|arrete d'ecouter|coupe le micro)/.test(norm)) {
      const turnOff = /(desactive|coupe|arrete|stop|off)/.test(norm);
      if ((turnOff && wakeWordEnabled) || (!turnOff && !wakeWordEnabled)) {
        onToggleWakeWord();
      }
      executed.push({
        label: 'Réveil « Lyra »',
        detail: turnOff ? 'Désactivé' : 'Écoute active',
      });
      responses.push(
        turnOff
          ? 'J’ai désactivé l’écoute continue du mot-clé Lyra.'
          : 'L’écoute continue « Dis Lyra » est active.'
      );
      return;
    }

    // 19. Greetings & Capabilities
    if (/(bonjour|salut|coucou|hello|qui es-tu|qui es tu|ton nom|aide|help|que peux-tu faire)/.test(norm)) {
      responses.push(
        `Je suis Lyra, l’IA locale intégrée à ${osShort} (propulsé par CD-Tech)${ollamaConnected ? ` et connectée à Ollama (${ollamaConfig.model})` : ''}. Dites « Lyra » ou demandez-moi d’ouvrir vos apps, verrouiller la session, créer/restaurer un snapshot Btrfs, lancer les mises à jour Nobara ou répondre à n’importe quelle question via Ollama.`
      );
      return;
    }
  };

  const applyOllamaParsedActions = (
    parsedActions: OllamaParsedAction[],
    executed: LyraExecutedAction[]
  ) => {
    const validAppIds: AppId[] = [
      'welcome', 'brave', 'outlook', 'crystaldisk', 'hwinfo', 'control', 'terminal',
      'files', 'packages', 'monitor', 'studio', 'builder', 'editor', 'runtime',
      'xbox', 'devmgr', 'booster', 'utilities', 'lyra',
    ];
    for (const act of parsedActions) {
      const arg0 = (act.args[0] || '').toLowerCase();
      switch (act.type) {
        case 'OPEN_APP':
          if (validAppIds.includes(arg0 as AppId)) {
            actions.openApp(arg0 as AppId);
            executed.push({ label: 'Ollama → App', detail: arg0 });
          }
          break;
        case 'CLOSE_APP':
          if (validAppIds.includes(arg0 as AppId)) {
            actions.closeApp(arg0 as AppId);
            executed.push({ label: 'Ollama → Fermer', detail: arg0 });
          }
          break;
        case 'THEME':
          if (['macos-cyber-glass', 'cyberpunk-2077', 'cyber-monolith'].includes(arg0)) {
            actions.applyThemePreset(arg0 as ThemePresetId);
            executed.push({ label: 'Ollama → Thème', detail: arg0 });
          }
          break;
        case 'VOLUME': {
          const v = Number(arg0);
          if (Number.isFinite(v)) {
            const clamped = Math.max(0, Math.min(100, Math.round(v)));
            actions.setMuted(clamped === 0);
            actions.setVolume(clamped);
            executed.push({ label: 'Ollama → Volume', detail: `${clamped}%` });
          }
          break;
        }
        case 'BRIGHTNESS': {
          const b = Number(arg0);
          if (Number.isFinite(b)) {
            const clamped = Math.max(35, Math.min(100, Math.round(b)));
            actions.setBrightness(clamped);
            executed.push({ label: 'Ollama → Luminosité', detail: `${clamped}%` });
          }
          break;
        }
        case 'NIGHT_LIGHT':
          actions.setNightLight(arg0 === 'on');
          executed.push({ label: 'Ollama → Nocturne', detail: arg0 === 'on' ? 'ON' : 'OFF' });
          break;
        case 'WIFI':
          actions.setWifi(arg0 === 'on');
          executed.push({ label: 'Ollama → Wi-Fi', detail: arg0 === 'on' ? 'ON' : 'OFF' });
          break;
        case 'BLUETOOTH':
          actions.setBluetooth(arg0 === 'on');
          executed.push({ label: 'Ollama → Bluetooth', detail: arg0 === 'on' ? 'ON' : 'OFF' });
          break;
        case 'TURBO':
          actions.setTurbo(arg0 === 'on');
          executed.push({ label: 'Ollama → Turbo', detail: arg0 === 'on' ? 'ON' : 'OFF' });
          break;
        case 'WORKSPACE': {
          const ws = Number(arg0);
          if (ws >= 1 && ws <= 3) {
            actions.setWorkspace(ws);
            executed.push({ label: 'Ollama → Bureau', detail: `${ws}/3` });
          }
          break;
        }
        case 'LOCK_SESSION':
          actions.lockSession();
          executed.push({ label: 'Ollama → Session', detail: 'Verrouillée' });
          break;
        case 'BTRFS_SNAPSHOT':
          actions.createBtrfsSnapshot(act.args[0] || 'Snapshot Ollama', 'lyra');
          executed.push({ label: 'Ollama → Btrfs', detail: act.args[0] || 'Snapshot créé' });
          break;
        case 'NOBARA_UPDATE':
          actions.runNobaraUpdate();
          executed.push({ label: 'Ollama → Nobara', detail: 'Sync Sécurité lancée' });
          break;
        case 'LYRA_UPDATE':
          actions.runLyraUpdate();
          executed.push({ label: 'Ollama → Lyra', detail: 'Mise à jour lancée' });
          break;
        case 'CREATE_FILE': {
          const fName = (act.args[0] || 'Note_Lyra.md').replace(/["'«»]/g, '').trim();
          const content = act.args.slice(1).join(' | ') || `Créé par Lyra × Ollama (${ollamaConfig.model})`;
          actions.createFile(fName, '/home/cedric/Documents', content);
          executed.push({ label: 'Ollama → Fichier', detail: fName });
          break;
        }
        default:
          break;
      }
    }
  };

  const handleSend = async (overridePrompt?: string, fromVoice = false) => {
    const prompt = (overridePrompt ?? input).trim();
    if (!prompt || isThinking) return;

    const userMsg: LyraMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: prompt,
      timestamp: nowTime(),
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!overridePrompt) setInput('');
    setIsThinking(true);

    // Split compound multi-task instructions cleanly
    const clauses = prompt
      .split(/(?:\s*[,;]\s*|\s+(?:puis|ensuite)\s+|\s+et\s+(?=(?:ouvre|lance|ferme|mets|passe|active|desactive|désactive|coupe|regle|règle|cree|crée|installe|optimise|monte|baisse|redemarre|redémarre|verrouille|deverrouille|déverrouille|restaure)))/i)
      .map((c) => c.trim())
      .filter(Boolean);

    const executed: LyraExecutedAction[] = [];
    const responses: string[] = [];

    clauses.forEach((clause) => executeSingleClause(clause, executed, responses));

    const normPrompt = normalizeFr(prompt);
    const wantsOpenLLM =
      ollamaConfig.enabled &&
      ollamaConnected &&
      (responses.length === 0 ||
        /^(explique|ecris|redige|resume|traduis|corrige|code|genere|pourquoi|comment|compare|donne-moi|aide-moi)/.test(
          normPrompt
        ));

    if (wantsOpenLLM) {
      const historyForOllama = messages.slice(-8).map((m) => ({
        role: m.role === 'user' ? ('user' as const) : ('assistant' as const),
        content: m.text,
      }));
      const res = await askOllamaChat({
        config: ollamaConfig,
        userPrompt: prompt,
        history: historyForOllama,
        systemContext: {
          osName,
          activeUser: activeUser === 'guest' ? 'Invité (Sandbox)' : 'Cédric (Administrateur)',
          themeName:
            THEME_PRESETS.find((t) => t.id === themeState.themePresetId)?.name || 'Cyberpunk 2077',
          liveRamMb,
          wifiEnabled,
          bluetoothEnabled,
          volume,
          isMuted,
          brightness,
          nightLight,
          turboMode,
          activeWorkspace,
          openApps: windows.filter((w) => w.isOpen && !w.isMinimized).map((w) => w.title),
          recentFiles: vfs.filter((n) => n.type === 'file').slice(0, 6).map((f) => f.name),
          nobaraStatus: autoUpdateState.nobaraLastSync,
          snapshotCount,
        },
      });

      if (res.ok) {
        if (res.actions.length > 0) {
          applyOllamaParsedActions(res.actions, executed);
        }
        const lyraMsg: LyraMessage = {
          id: `l-${Date.now()}`,
          role: 'lyra',
          text: res.reply,
          timestamp: nowTime(),
          actions: executed.length > 0 ? executed : undefined,
          engineLabel: `Ollama · ${ollamaConfig.model}`,
        };
        setMessages((prev) => [...prev, lyraMsg]);
        setIsThinking(false);
        speakFrench(res.reply, fromVoice);
        return;
      }

      // If Ollama call failed mid-flight, keep local response or report clearly
      const fallbackText =
        responses.length > 0
          ? responses.join(' ')
          : `${res.error || 'Ollama local indisponible.'} Je reste active en mode NLU local pour toutes vos commandes système.`;
      const lyraMsg: LyraMessage = {
        id: `l-${Date.now()}`,
        role: 'lyra',
        text: fallbackText,
        timestamp: nowTime(),
        actions: executed.length > 0 ? executed : undefined,
        engineLabel: 'Lyra NLU Local',
      };
      setMessages((prev) => [...prev, lyraMsg]);
      setIsThinking(false);
      speakFrench(fallbackText, fromVoice);
      return;
    }

    setTimeout(() => {
      const replyText =
        responses.length > 0
          ? responses.join(' ')
          : `Je n’ai pas identifié de commande système directe dans « ${prompt} ». Pour des discussions libres, du code ou de la rédaction, lancez Ollama sur votre PC (bouton « Ollama » ci-dessus) ou essayez « Crée un snapshot Btrfs », « Verrouille la session » ou « Diagnostic système ».`;

      const lyraMsg: LyraMessage = {
        id: `l-${Date.now()}`,
        role: 'lyra',
        text: replyText,
        timestamp: nowTime(),
        actions: executed.length > 0 ? executed : undefined,
        engineLabel: 'Lyra NLU Local',
      };
      setMessages((prev) => [...prev, lyraMsg]);
      setIsThinking(false);
      speakFrench(replyText, fromVoice);
    }, 200);
  };

  useEffect(() => {
    if (!pendingVoiceCommand || pendingVoiceCommand.id === lastConsumedVoiceIdRef.current) return;
    lastConsumedVoiceIdRef.current = pendingVoiceCommand.id;
    handleSend(pendingVoiceCommand.text, true);
    onConsumeVoiceCommand?.();
  }, [pendingVoiceCommand]);

  const toggleVoiceInput = () => {
    type SpeechRecognitionCtor = new () => {
      lang: string;
      interimResults: boolean;
      onresult: (ev: { results: { [k: number]: { [k: number]: { transcript: string } } } }) => void;
      onerror: () => void;
      onend: () => void;
      start: () => void;
    };
    const w = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Rec) {
      setMessages((prev) => [
        ...prev,
        {
          id: `l-mic-${Date.now()}`,
          role: 'lyra',
          timestamp: nowTime(),
          text: 'La dictée vocale n’est pas exposée par ce navigateur, mais vous pouvez me taper n’importe quelle commande système ici.',
        },
      ]);
      return;
    }
    try {
      const rec = new Rec();
      rec.lang = 'fr-FR';
      rec.interimResults = false;
      setIsListening(true);
      rec.onresult = (ev) => {
        const transcript = ev.results?.[0]?.[0]?.transcript;
        setIsListening(false);
        if (transcript) handleSend(transcript);
      };
      rec.onerror = () => setIsListening(false);
      rec.onend = () => setIsListening(false);
      rec.start();
    } catch {
      setIsListening(false);
    }
  };

  const quickCommands = [
    {
      label: 'Snapshot Btrfs maintenant',
      cmd: 'Crée un snapshot Btrfs maintenant',
      icon: <HardDrive className="w-3.5 h-3.5 text-cyan-400" />,
    },
    {
      label: 'MàJ Sécurité Nobara & Lyra IA',
      cmd: 'Mets à jour le système Nobara et mets à jour Lyra IA',
      icon: <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />,
    },
    {
      label: 'Thème macOS Cyberpunk + Turbo',
      cmd: 'Mets le thème macOS Cyberpunk et active le mode turbo',
      icon: <Palette className="w-3.5 h-3.5 text-fuchsia-400" />,
    },
    {
      label: 'Verrouiller la session',
      cmd: 'Verrouille la session',
      icon: <Lock className="w-3.5 h-3.5 text-amber-400" />,
    },
    {
      label: 'Diagnostic complet du PC',
      cmd: 'Fais un diagnostic complet du système',
      icon: <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />,
    },
    {
      label: 'Mode Soir (Nocturne + 75%)',
      cmd: 'Active le mode nocturne et mets la luminosité à 75%',
      icon: <Sliders className="w-3.5 h-3.5 text-sky-400" />,
    },
    {
      label: 'Créer une note Btrfs',
      cmd: 'Crée une note Plan_CDTech.md : Station AetherOS prête',
      icon: <Terminal className="w-3.5 h-3.5 text-indigo-400" />,
    },
  ];

  const availableModels = Array.from(
    new Set([...ollamaModels, ollamaConfig.model, ...RECOMMENDED_OLLAMA_MODELS].filter(Boolean))
  );

  const ollamaOrigin = typeof window !== 'undefined' ? window.location.origin : 'http://127.0.0.1:3411';
  const ollamaServeCommand = `OLLAMA_ORIGINS="${ollamaOrigin}" ollama serve`;

  const copyOllamaCmd = () => {
    navigator.clipboard?.writeText(ollamaServeCommand).catch(() => undefined);
    setCopiedCmd(true);
    window.setTimeout(() => setCopiedCmd(false), 1800);
  };

  return (
    <div className="flex flex-col h-full text-slate-900 dark:text-slate-100 overflow-hidden">
      {/* Top Futuristic Lyra Neural Header */}
      <div className="px-4 py-3 border-b border-slate-200/60 dark:border-cyan-400/25 bg-white/35 dark:bg-[#050c1e]/55 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          {/* Animated Holographic Lyra Core Avatar */}
          <div className="relative w-10 h-10 shrink-0 flex items-center justify-center">
            <div
              className={`absolute inset-0 rounded-full bg-gradient-to-tr from-[#00f0ff] via-indigo-500 to-[#ff2a6d] blur-md opacity-60 ${
                isThinking || isListening ? 'animate-ping' : 'animate-pulse'
              }`}
            />
            <div className="relative w-10 h-10 rounded-full bg-[#060d1f] border border-cyan-400/70 flex items-center justify-center overflow-hidden shadow-[0_0_16px_rgba(0,240,255,0.45)]">
              <svg viewBox="0 0 64 64" className="w-8 h-8">
                <defs>
                  <linearGradient id="lyraOrb" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#00f0ff" />
                    <stop offset="50%" stopColor="#a855f7" />
                    <stop offset="100%" stopColor="#ff2a6d" />
                  </linearGradient>
                </defs>
                <circle cx="32" cy="32" r="22" fill="none" stroke="url(#lyraOrb)" strokeWidth="2.5" strokeDasharray="8 4" />
                <circle cx="32" cy="32" r="12" fill="url(#lyraOrb)" fillOpacity="0.3" stroke="#00f0ff" strokeWidth="2" />
                <path d="M32 22L38 32L32 42L26 32Z" fill="#ffffff" />
              </svg>
            </div>
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm font-extrabold font-display tracking-wider text-slate-900 dark:text-white">
                LYRA
              </h2>
              <span className="px-1.5 py-0.5 rounded-xs text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 border border-cyan-400/35">
                {autoUpdateState.lyraModelVersion}
              </span>
              <button
                onClick={() => setShowOllamaPanel((v) => !v)}
                title="Configurer le serveur LLM local Ollama"
                className={`px-2 py-0.5 rounded-xs text-[10px] font-mono font-bold border flex items-center gap-1 transition-colors ${
                  ollamaConnected && ollamaConfig.enabled
                    ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-600 dark:text-emerald-300'
                    : 'bg-amber-500/15 border-amber-400/40 text-amber-700 dark:text-amber-300 hover:bg-amber-500/25'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    ollamaConnected && ollamaConfig.enabled
                      ? 'bg-emerald-400 animate-pulse'
                      : 'bg-amber-400'
                  }`}
                />
                <span>
                  {ollamaConnected && ollamaConfig.enabled
                    ? `Ollama · ${ollamaConfig.model}`
                    : 'Ollama Local'}
                </span>
                {showOllamaPanel ? (
                  <ChevronUp className="w-3 h-3" />
                ) : (
                  <ChevronDown className="w-3 h-3" />
                )}
              </button>
            </div>
            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-300/80 truncate">
              Noyau Neural CD-Tech · Ollama {ollamaConnected ? 'Connecté' : 'En attente'} · Nobara {autoUpdateState.nobaraAutoSecurity ? 'Auto' : 'Manuel'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={onToggleWakeWord}
            title={
              wakeWordEnabled
                ? 'Écoute vocale « Lyra » active — cliquez pour couper'
                : 'Activer la détection vocale permanente du mot-clé « Lyra »'
            }
            className={`px-2.5 py-1.5 rounded-md border text-[10px] font-mono font-bold flex items-center gap-1.5 transition-all ${
              wakeWordArmed
                ? 'bg-fuchsia-500/30 border-fuchsia-400 text-fuchsia-200 animate-pulse shadow-[0_0_16px_rgba(217,70,239,0.55)]'
                : wakeWordEnabled
                  ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200 shadow-[0_0_12px_rgba(0,240,255,0.3)]'
                  : 'bg-white/40 dark:bg-white/5 border-slate-300/60 dark:border-cyan-400/25 text-slate-600 dark:text-slate-300 hover:border-cyan-400/60'
            }`}
          >
            <Radio className={`w-3 h-3 ${wakeWordEnabled ? 'animate-pulse text-cyan-300' : ''}`} />
            <span>
              {wakeWordArmed
                ? 'À l’écoute...'
                : wakeWordEnabled
                  ? 'Dis « Lyra » ON'
                  : 'Dis « Lyra » OFF'}
            </span>
          </button>
          <button
            onClick={actions.runLyraUpdate}
            disabled={isUpdatingLyra}
            title="Vérifier et appliquer les mises à jour locales de Lyra IA"
            className="px-2 py-1.5 rounded-md bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-emerald-600 dark:text-emerald-300 text-[10px] font-mono font-bold flex items-center gap-1 transition-colors disabled:opacity-60"
          >
            <RefreshCw className={`w-3 h-3 ${isUpdatingLyra ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{isUpdatingLyra ? 'MàJ...' : 'MàJ IA'}</span>
          </button>
          <button
            onClick={() => setVoiceReplyEnabled((v) => !v)}
            title={voiceReplyEnabled ? 'Désactiver la voix de Lyra' : 'Activer la réponse vocale de Lyra'}
            className={`p-2 rounded-md border text-xs transition-colors ${
              voiceReplyEnabled
                ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-300'
                : 'bg-white/40 dark:bg-white/5 border-slate-300/60 dark:border-cyan-400/20 text-slate-500 dark:text-slate-300 hover:border-cyan-400/50'
            }`}
          >
            {voiceReplyEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={() => setMessages([initialGreeting])}
            title="Effacer la conversation"
            className="p-2 rounded-md bg-white/40 dark:bg-white/5 border border-slate-300/60 dark:border-cyan-400/20 text-slate-500 dark:text-slate-300 hover:text-rose-400 hover:border-rose-400/40 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Collapsible Ollama Local LLM Bridge Configuration Panel */}
      {showOllamaPanel && (
        <div className="px-4 py-3 border-b border-cyan-400/25 bg-white/60 dark:bg-[#061229]/85 space-y-2.5 text-xs shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-bold">
              <Server className="w-4 h-4 text-cyan-400" />
              <span>Liaison Locale Ollama (100 % Hors-Ligne · Loopback Sécurisé)</span>
            </div>
            <label className="flex items-center gap-2 cursor-pointer text-[11px] font-mono">
              <input
                type="checkbox"
                checked={ollamaConfig.enabled}
                onChange={(e) => onUpdateOllamaConfig({ enabled: e.target.checked })}
                className="accent-cyan-400"
              />
              <span>Activer le pont Ollama</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
            <label className="sm:col-span-5 space-y-1">
              <span className="text-[10px] font-mono text-slate-500 dark:text-cyan-200/80 block">
                Adresse locale Ollama (127.0.0.1 / localhost)
              </span>
              <input
                type="text"
                value={endpointDraft}
                onChange={(e) => setEndpointDraft(e.target.value)}
                onBlur={() => {
                  const safe = sanitizeLocalOllamaEndpoint(endpointDraft);
                  if (safe) {
                    onUpdateOllamaConfig({ endpoint: safe });
                  } else {
                    setEndpointDraft(ollamaConfig.endpoint);
                  }
                }}
                placeholder="http://127.0.0.1:11434"
                className="w-full px-2.5 py-1.5 rounded-sm bg-white/80 dark:bg-[#040a18] border border-slate-300/70 dark:border-cyan-400/35 font-mono text-[11px]"
              />
            </label>

            <label className="sm:col-span-4 space-y-1">
              <span className="text-[10px] font-mono text-slate-500 dark:text-cyan-200/80 block">
                Modèle Ollama ({ollamaModels.length > 0 ? `${ollamaModels.length} détecté(s)` : 'Presets'})
              </span>
              <select
                value={ollamaConfig.model}
                onChange={(e) => onUpdateOllamaConfig({ model: e.target.value })}
                className="w-full px-2 py-1.5 rounded-sm bg-white/80 dark:bg-[#040a18] border border-slate-300/70 dark:border-cyan-400/35 font-mono text-[11px]"
              >
                {availableModels.map((m) => (
                  <option key={m} value={m}>
                    {ollamaModels.includes(m) ? `● ${m} (Installé)` : m}
                  </option>
                ))}
              </select>
            </label>

            <div className="sm:col-span-3">
              <button
                type="button"
                disabled={isCheckingOllama}
                onClick={() => {
                  const safe = sanitizeLocalOllamaEndpoint(endpointDraft);
                  if (safe) onUpdateOllamaConfig({ endpoint: safe });
                  void onTestOllama(safe || endpointDraft);
                }}
                className="w-full px-3 py-1.5 rounded-sm bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60"
              >
                <RefreshCw className={`w-3 h-3 ${isCheckingOllama ? 'animate-spin' : ''}`} />
                <span>{isCheckingOllama ? 'Test...' : 'Tester'}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px]">
            <span
              className={`font-mono ${
                ollamaConnected
                  ? 'text-emerald-600 dark:text-emerald-300'
                  : 'text-amber-700 dark:text-amber-300'
              }`}
            >
              {ollamaConnected
                ? `Connecté à ${ollamaConfig.endpoint} · ${ollamaModels.length} modèle(s) prêt(s).`
                : ollamaError || 'Démarrez Ollama sur votre PC pour activer le LLM local.'}
            </span>

            <button
              type="button"
              onClick={copyOllamaCmd}
              className="px-2 py-1 rounded-sm bg-slate-900/80 text-cyan-300 border border-cyan-400/35 font-mono text-[10px] flex items-center gap-1.5 hover:border-cyan-300"
              title="Copier la commande pour lancer Ollama avec CORS autorisé"
            >
              {copiedCmd ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copiedCmd ? 'Copié !' : ollamaServeCommand}</span>
            </button>
          </div>
        </div>
      )}

      {/* Live Local Engine Telemetry Strip */}
      <div className="px-4 py-1.5 border-b border-slate-200/50 dark:border-cyan-400/15 bg-white/25 dark:bg-[#040917]/40 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-slate-600 dark:text-cyan-200/80 shrink-0">
        <span className="flex items-center gap-1.5">
          <Cpu className="w-3 h-3 text-cyan-400" />
          {ollamaConnected && ollamaConfig.enabled
            ? `Ollama (${ollamaConfig.model}) + NLU`
            : 'NLU Local CD-Tech'} · {wakeWordStatus} · Nobara : {isUpdatingNobara ? 'Sync...' : `${autoUpdateState.nobaraSecurityPatchesApplied} CVE`}
        </span>
        <span>
          Snapshots Btrfs : {snapshotCount} · RAM : {liveRamMb} Mo
        </span>
      </div>

      {/* Chat Conversation Stream */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3.5">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[84%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed shadow-md ${
                msg.role === 'user'
                  ? 'bg-gradient-to-r from-cyan-500/85 via-indigo-600/85 to-fuchsia-600/85 text-white'
                  : 'bg-white/65 dark:bg-[#081329]/72 border border-slate-200/70 dark:border-cyan-400/30 text-slate-900 dark:text-slate-100'
              }`}
            >
              <div className="flex items-center justify-between gap-4 mb-1 text-[10px] opacity-75 font-mono">
                <span className="font-bold">
                  {msg.role === 'user'
                    ? activeUser === 'guest'
                      ? 'Invité'
                      : 'Cédric'
                    : `Lyra · ${msg.engineLabel || 'IA Locale'}`}
                </span>
                <span>{msg.timestamp}</span>
              </div>
              <p className="whitespace-pre-wrap">{msg.text}</p>

              {/* Executed Native OS Actions Chips */}
              {msg.actions && msg.actions.length > 0 && (
                <div className="mt-2.5 pt-2 border-t border-slate-300/40 dark:border-cyan-400/20 flex flex-wrap gap-1.5">
                  {msg.actions.map((act, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-emerald-500/18 border border-emerald-400/40 text-emerald-700 dark:text-emerald-300 text-[10px] font-mono font-semibold"
                    >
                      <CheckCircle2 className="w-3 h-3 shrink-0" />
                      <span>
                        {act.label} : {act.detail}
                      </span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {isThinking && (
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-500 dark:text-cyan-300 px-1">
            <Sparkles className="w-3.5 h-3.5 animate-spin" />
            <span>
              {ollamaConnected && ollamaConfig.enabled
                ? `Lyra × Ollama (${ollamaConfig.model}) réfléchit...`
                : 'Lyra exécute vos instructions système...'}
            </span>
          </div>
        )}
      </div>

      {/* Quick Command Suggestions */}
      <div className="px-4 py-2 border-t border-slate-200/50 dark:border-cyan-400/15 bg-white/25 dark:bg-[#050c1e]/40 flex items-center gap-1.5 overflow-x-auto shrink-0">
        {quickCommands.map((qc) => (
          <button
            key={qc.label}
            onClick={() => handleSend(qc.cmd)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-white/55 dark:bg-[#09162e]/70 hover:bg-cyan-500/20 border border-slate-300/60 dark:border-cyan-400/25 hover:border-cyan-400 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors"
          >
            {qc.icon}
            <span>{qc.label}</span>
          </button>
        ))}
      </div>

      {/* Bottom Natural-Language Command Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="p-3 border-t border-slate-200/60 dark:border-cyan-400/25 bg-white/45 dark:bg-[#050b1b]/65 flex items-center gap-2 shrink-0"
      >
        <button
          type="button"
          onClick={toggleVoiceInput}
          title={isListening ? 'Écoute vocale active...' : 'Parler à Lyra (Micro)'}
          className={`p-2.5 rounded-md border transition-colors shrink-0 ${
            isListening
              ? 'bg-rose-500 border-rose-400 text-white animate-pulse'
              : 'bg-white/60 dark:bg-[#09162e]/75 border-slate-300/70 dark:border-cyan-400/30 text-slate-700 dark:text-cyan-300 hover:border-cyan-400'
          }`}
        >
          {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Demandez à Lyra d’exécuter une ou plusieurs tâches (ex: Mets le thème macOS et ouvre Brave)..."
          className="flex-1 px-3.5 py-2 text-xs rounded-md bg-white/75 dark:bg-[#071329]/80 border border-slate-300/70 dark:border-cyan-400/35 focus:border-cyan-400 focus:outline-none text-slate-900 dark:text-cyan-50 placeholder:text-slate-400"
        />

        <button
          type="submit"
          className="px-4 py-2 rounded-md bg-gradient-to-r from-[#00f0ff] via-indigo-500 to-[#ff2a6d] hover:brightness-110 text-white font-bold font-display tracking-wide text-xs flex items-center gap-1.5 shadow-[0_0_16px_rgba(0,240,255,0.3)] transition-all shrink-0"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Exécuter</span>
        </button>
      </form>
    </div>
  );
};
