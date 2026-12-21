import React, { useState, useEffect } from 'react';
import {
  Zap,
  Trash2,
  Cpu,
  Wifi,
  HardDrive,
  CheckCircle2,
  Sparkles,
  RefreshCw,
  Gauge,
} from 'lucide-react';
import { loadPersistedState, savePersistedState } from '../../utils/osStorage';

interface PerformanceBoosterAppProps {
  osName?: string;
  turboActive: boolean;
  onToggleTurbo: (next: boolean) => void;
  onNotify: (msg: string) => void;
}

interface CleanItem {
  id: string;
  label: string;
  path: string;
  sizeMb: number;
  selected: boolean;
}

const DEFAULT_CLEAN_ITEMS: CleanItem[] = [
  { id: 'c1', label: 'Cache paquets DNF5 / Flatpak obsolètes', path: '/var/cache/libdnf5', sizeMb: 640, selected: true },
  { id: 'c2', label: 'Fichiers temporaires Win32 Proton', path: 'C:\\Windows\\Temp', sizeMb: 415, selected: true },
  { id: 'c3', label: 'Anciens caches Shaders Vulkan / DXVK', path: '~/.cache/mesa_shader_cache', sizeMb: 890, selected: true },
  { id: 'c4', label: 'Journaux système systemd (journalctl > 7j)', path: '/var/log/journal', sizeMb: 210, selected: true },
  { id: 'c5', label: 'Cache navigateur & miniatures bureau', path: '~/.cache/thumbnails', sizeMb: 175, selected: true },
];

const DEFAULT_TWEAKS = {
  zram: true,
  ntsync: true,
  hugepages: true,
  tcpBbr: true,
  nvmeScheduler: true,
  disableTelemetry: true,
};

export const PerformanceBoosterApp: React.FC<PerformanceBoosterAppProps> = ({
  osName = 'AetherOS 24.11',
  turboActive,
  onToggleTurbo,
  onNotify,
}) => {
  const shortOs = osName.split(' ')[0] || 'AetherOS';
  const [isCleaning, setIsCleaning] = useState<boolean>(false);
  const [totalCleanedMb, setTotalCleanedMb] = useState<number>(() =>
    loadPersistedState('booster_cleaned_mb', 0)
  );
  const [cleanItems, setCleanItems] = useState<CleanItem[]>(() =>
    loadPersistedState('booster_clean_items', DEFAULT_CLEAN_ITEMS)
  );
  const [tweaks, setTweaks] = useState(() =>
    loadPersistedState('booster_tweaks', DEFAULT_TWEAKS)
  );

  useEffect(() => {
    savePersistedState('booster_cleaned_mb', totalCleanedMb);
  }, [totalCleanedMb]);

  useEffect(() => {
    savePersistedState('booster_clean_items', cleanItems);
  }, [cleanItems]);

  useEffect(() => {
    savePersistedState('booster_tweaks', tweaks);
  }, [tweaks]);

  const selectedSizeMb = cleanItems
    .filter((c) => c.selected)
    .reduce((sum, c) => sum + c.sizeMb, 0);

  const toggleTurboMode = () => {
    const next = !turboActive;
    onToggleTurbo(next);
    onNotify(
      next
        ? `Mode Turbo Gaming Activé : GameMode + CPU Boost + Cache RAM purgé (Latence 0.11 ms) !`
        : `Mode Turbo désactivé : retour au profil équilibré ${shortOs}.`
    );
  };

  const runSmartClean = () => {
    if (selectedSizeMb === 0) {
      onNotify('Votre système est déjà parfaitement propre (0 Mo à nettoyer).');
      return;
    }
    setIsCleaning(true);
    setTimeout(() => {
      setTotalCleanedMb((prev) => prev + selectedSizeMb);
      setCleanItems((prev) =>
        prev.map((c) => (c.selected ? { ...c, sizeMb: 0 } : c))
      );
      setIsCleaning(false);
      onNotify(`Nettoyage terminé : ${(selectedSizeMb / 1024).toFixed(2)} Go libérés sur le SSD NVMe !`);
    }, 850);
  };

  const toggleTweak = (key: keyof typeof tweaks, label: string) => {
    const next = !tweaks[key];
    setTweaks((prev) => ({ ...prev, [key]: next }));
    onNotify(`Optimisation noyau « ${label} » ${next ? 'activée' : 'désactivée'}.`);
  };

  const activeTweakCount = Object.values(tweaks).filter(Boolean).length;
  const perfScore = Math.min(100, 82 + activeTweakCount * 2 + (turboActive ? 6 : 0));

  return (
    <div className="flex flex-col h-full overflow-y-auto p-5 space-y-5 text-slate-900 dark:text-slate-100">
      {/* Top Hero Score + 1-Click Turbo Gaming Button */}
      <div className="p-4 rounded-md border border-cyan-400/35 bg-gradient-to-r from-cyan-500/15 via-indigo-500/12 to-fuchsia-500/15 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full border-4 border-cyan-400 bg-[#050c1e]/75 flex flex-col items-center justify-center shrink-0">
            <span className="text-lg font-bold font-mono text-cyan-300 leading-none">{perfScore}</span>
            <span className="text-[9px] font-mono text-slate-300">/100</span>
          </div>
          <div>
            <div className="text-xs font-mono text-cyan-600 dark:text-cyan-300 uppercase tracking-wider">
              {shortOs} Turbo Engine · Noyau Hybride
            </div>
            <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
              Optimisation Performance, Latence Zéro & Nettoyage SSD
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-300/85 mt-0.5">
              Latence noyau : <strong className="font-mono text-emerald-400">{turboActive ? '0.11 ms' : '0.16 ms'}</strong> · RAM repos :{' '}
              <strong className="font-mono text-cyan-300">{turboActive ? '510 Mo' : '640 Mo'}</strong>
              {totalCleanedMb > 0 && (
                <> · Espace récupéré : <strong className="font-mono text-[#fcee0a]">{(totalCleanedMb / 1024).toFixed(2)} Go</strong></>
              )}
            </p>
          </div>
        </div>

        <button
          onClick={toggleTurboMode}
          className={`px-4 py-2.5 cyber-chamfer-sm font-bold font-display text-xs flex items-center gap-2 transition-all shrink-0 ${
            turboActive
              ? 'bg-emerald-400 text-slate-950 shadow-[0_0_24px_rgba(52,211,153,0.45)]'
              : 'bg-[#fcee0a] hover:bg-[#fff44f] text-slate-950 shadow-[0_0_20px_rgba(252,238,10,0.3)]'
          }`}
        >
          <Zap className="w-4 h-4" />
          <span>{turboActive ? 'Mode Turbo Gaming ACTIF' : 'Activer Turbo Gaming (1 Clic)'}</span>
        </button>
      </div>

      {/* Section 1: Smart Disk & Cache Cleaner */}
      <section className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-300 flex items-center gap-1.5">
              <Trash2 className="w-3.5 h-3.5" /> Nettoyage Intelligent (Caches Linux, Win32 & Shaders)
            </h3>
          </div>
          <button
            onClick={runSmartClean}
            disabled={isCleaning}
            className="px-3.5 py-1.5 rounded-sm bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isCleaning ? 'animate-spin' : ''}`} />
            <span>
              {isCleaning
                ? 'Nettoyage...'
                : selectedSizeMb > 0
                  ? `Nettoyer ${(selectedSizeMb / 1024).toFixed(2)} Go`
                  : 'Système Propre'}
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
          {cleanItems.map((item) => (
            <label
              key={item.id}
              className="p-3 rounded-sm border border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45 flex items-center justify-between gap-3 cursor-pointer hover:border-cyan-400/50"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <input
                  type="checkbox"
                  checked={item.selected}
                  onChange={() =>
                    setCleanItems((prev) =>
                      prev.map((c) => (c.id === item.id ? { ...c, selected: !c.selected } : c))
                    )
                  }
                  className="accent-cyan-400"
                />
                <div className="min-w-0">
                  <div className="font-bold truncate">{item.label}</div>
                  <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 truncate">{item.path}</div>
                </div>
              </div>
              <span className={`font-mono font-bold shrink-0 ${item.sizeMb === 0 ? 'text-emerald-400' : 'text-cyan-400'}`}>
                {item.sizeMb === 0 ? 'Propre' : `${item.sizeMb} Mo`}
              </span>
            </label>
          ))}
        </div>
      </section>

      {/* Section 2: Kernel Performance Tweaks */}
      <section className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-300 flex items-center gap-1.5">
          <Gauge className="w-3.5 h-3.5" /> Optimisations Avancées du Noyau {osName}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
          {[
            {
              key: 'zram' as const,
              icon: <Cpu className="w-4 h-4 text-cyan-400" />,
              title: 'Compression RAM zram (zstd)',
              desc: 'Compresse la mémoire inactive en temps réel pour éviter tout swap SSD lent.',
            },
            {
              key: 'ntsync' as const,
              icon: <Sparkles className="w-4 h-4 text-[#fcee0a]" />,
              title: 'Noyau NTSync + Fsync (Jeux .exe)',
              desc: 'Synchronisation native des threads Windows dans le noyau Linux (+12% FPS min).',
            },
            {
              key: 'tcpBbr' as const,
              icon: <Wifi className="w-4 h-4 text-emerald-400" />,
              title: 'Contrôle Réseau Google TCP BBR',
              desc: 'Réduit le ping et optimise le débit pour Xbox Cloud Gaming 60 FPS et Steam.',
            },
            {
              key: 'nvmeScheduler' as const,
              icon: <HardDrive className="w-4 h-4 text-fuchsia-400" />,
              title: 'I/O Scheduler NVMe Direct (none/kyber)',
              desc: 'Accès direct multi-files aux SSD NVMe Gen4 pour des chargements instantanés.',
            },
            {
              key: 'hugepages' as const,
              icon: <Cpu className="w-4 h-4 text-sky-400" />,
              title: 'Transparent HugePages (madvise)',
              desc: 'Accélère Blender, DaVinci Resolve, les émulateurs et les gros jeux DirectX 12.',
            },
            {
              key: 'disableTelemetry' as const,
              icon: <CheckCircle2 className="w-4 h-4 text-emerald-400" />,
              title: 'Blocage Tâches de Fond & Télémétrie',
              desc: 'Garantit 0% CPU gaspillé par l’indexation ou les traceurs en arrière-plan.',
            },
          ].map((tw) => {
            const active = tweaks[tw.key];
            return (
              <div
                key={tw.key}
                className="p-3 rounded-sm border border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45 flex items-center justify-between gap-3"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className="mt-0.5 shrink-0">{tw.icon}</div>
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">{tw.title}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-300/80">{tw.desc}</div>
                  </div>
                </div>
                <button
                  onClick={() => toggleTweak(tw.key, tw.title)}
                  className={`px-2.5 py-1 rounded-sm font-bold text-[11px] shrink-0 transition-colors ${
                    active
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-400/40'
                      : 'bg-slate-500/20 text-slate-400 border border-slate-500/30'
                  }`}
                >
                  {active ? 'Actif' : 'Off'}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
