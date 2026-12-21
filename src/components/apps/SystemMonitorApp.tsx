import React, { useState, useEffect } from 'react';
import {
  Cpu,
  HardDrive,
  Activity,
  XCircle,
  RotateCcw,
  Search,
  Play,
  Zap,
  Server,
  Power,
  Wifi,
  Trash2,
  ArrowUpDown,
} from 'lucide-react';
import { SystemProcess } from '../../types/os';
import { loadPersistedState, savePersistedState } from '../../utils/osStorage';

interface SystemMonitorAppProps {
  osName?: string;
  turboActive?: boolean;
  processes: SystemProcess[];
  onTerminateProcess: (pid: number) => void;
  onRestoreProcesses: () => void;
  onLaunchNewTask?: (cmd: string) => void;
  onNotify?: (msg: string) => void;
  protonBridgeEnabled: boolean;
}

type TaskTab = 'processes' | 'performance' | 'startup' | 'services';
type PerfMetric = 'cpu' | 'ram' | 'gpu' | 'disk' | 'net';

interface StartupItem {
  id: string;
  name: string;
  publisher: string;
  impact: 'Faible' | 'Moyen' | 'Élevé';
  bootMs: number;
  enabled: boolean;
}

interface SystemService {
  name: string;
  desc: string;
  pid: number | null;
  status: 'Actif' | 'Arrêté';
  group: 'Noyau Linux' | 'Pont Win32' | 'Audio & Réseau';
}

export const SystemMonitorApp: React.FC<SystemMonitorAppProps> = ({
  osName = 'AetherOS 24.11',
  turboActive = false,
  processes,
  onTerminateProcess,
  onRestoreProcesses,
  onLaunchNewTask,
  onNotify,
  protonBridgeEnabled,
}) => {
  const shortOs = osName.split(' ')[0] || 'AetherOS';
  const [activeTab, setActiveTab] = useState<TaskTab>('processes');
  const [subsystemFilter, setSubsystemFilter] = useState<string>('Tous');
  const [search, setSearch] = useState<string>('');
  const [sortBy, setSortBy] = useState<'cpu' | 'memoryMb' | 'pid'>('cpu');
  const [newTaskInput, setNewTaskInput] = useState<string>('');
  const [showRunBar, setShowRunBar] = useState<boolean>(false);
  const [priorities, setPriorities] = useState<Record<number, string>>({});

  // Live Performance Graphs (30-point rolling history)
  const [selectedMetric, setSelectedMetric] = useState<PerfMetric>('cpu');
  const [ramFreedMb, setRamFreedMb] = useState<number>(0);
  const [cpuHistory, setCpuHistory] = useState<number[]>([
    9, 12, 11, 14, 10, 8, 13, 16, 12, 11, 9, 10, 14, 15, 11, 9, 12, 13, 10, 11, 8, 12, 14, 11, 10, 9, 12, 11, 10, 12,
  ]);
  const [gpuHistory, setGpuHistory] = useState<number[]>([
    6, 8, 7, 10, 12, 9, 8, 14, 11, 10, 7, 8, 9, 12, 15, 11, 9, 8, 10, 13, 11, 9, 8, 10, 12, 9, 8, 11, 10, 9,
  ]);
  const [diskHistory, setDiskHistory] = useState<number[]>([
    3, 5, 4, 8, 18, 12, 6, 4, 3, 5, 9, 14, 7, 5, 4, 6, 11, 8, 5, 4, 3, 6, 9, 7, 4, 5, 8, 6, 4, 5,
  ]);
  const [netHistory, setNetHistory] = useState<number[]>([
    12, 18, 22, 15, 28, 34, 24, 19, 16, 21, 30, 26, 18, 15, 24, 38, 29, 22, 17, 25, 31, 20, 16, 22, 27, 19, 15, 24, 21, 18,
  ]);

  // Startup Applications (systemd-analyze)
  const [startupItems, setStartupItems] = useState<StartupItem[]>(() =>
    loadPersistedState('monitor_startup', [
      { id: 's1', name: `${shortOs} Wayland Compositor (Mica)`, publisher: `${shortOs} Core`, impact: 'Faible', bootMs: 180, enabled: true },
      { id: 's2', name: 'Pont Win32 Proton-GE & VKD3D Cache', publisher: `${shortOs} / Valve`, impact: 'Faible', bootMs: 240, enabled: true },
      { id: 's3', name: 'PipeWire Audio Low-Latency 48kHz', publisher: 'PipeWire Project', impact: 'Faible', bootMs: 95, enabled: true },
      { id: 's4', name: `${shortOs} Defender Temps Réel`, publisher: `${shortOs} Core Security`, impact: 'Moyen', bootMs: 310, enabled: true },
      { id: 's5', name: 'Steam Client (Démarrage silencieux)', publisher: 'Valve Corporation', impact: 'Élevé', bootMs: 680, enabled: false },
      { id: 's6', name: 'Xbox Game Pass Cloud Daemon', publisher: `Microsoft / ${shortOs}`, impact: 'Faible', bootMs: 145, enabled: true },
      { id: 's7', name: 'Discord & Spotify Overlay', publisher: 'Flatpak Verified', impact: 'Moyen', bootMs: 420, enabled: false },
    ])
  );

  // Systemd & Win32 Bridge Services
  const [services, setServices] = useState<SystemService[]>(() =>
    loadPersistedState('monitor_services', [
      { name: 'systemd-fastboot.service', desc: `Initialisation parallèle du noyau ${shortOs} 6.12-fsync`, pid: 1, status: 'Actif', group: 'Noyau Linux' },
      { name: 'aether-proton-bridge.service', desc: 'Traducteur Syscall NT / DirectX 12 vers Vulkan 1.3', pid: 489, status: 'Actif', group: 'Pont Win32' },
      { name: 'gamemoded.service', desc: 'Feral GameMode — Priorité CPU/GPU dynamique en jeu', pid: 520, status: 'Actif', group: 'Pont Win32' },
      { name: 'pipewire-pulse.service', desc: 'Serveur Audio HD 24-bit sans latence + Bluetooth LDAC', pid: 614, status: 'Actif', group: 'Audio & Réseau' },
      { name: 'NetworkManager.service', desc: 'Gestionnaire Wi-Fi 6E/7, Ethernet 2.5GbE & WireGuard', pid: 402, status: 'Actif', group: 'Audio & Réseau' },
      { name: 'bluetooth.service', desc: 'Pile BlueZ 5.79 & contrôleurs Xbox / DualSense', pid: 448, status: 'Actif', group: 'Audio & Réseau' },
      { name: 'firewalld.service', desc: 'Pare-feu dynamique Netfilter / nftables', pid: 390, status: 'Actif', group: 'Noyau Linux' },
      { name: 'nvidia-persistenced.service', desc: 'Persistance pilote GPU NVIDIA & accélération NVENC', pid: 712, status: 'Actif', group: 'Noyau Linux' },
      { name: 'btrfs-snapshotd.service', desc: 'Points de restauration Copy-on-Write instantanés', pid: 1042, status: 'Actif', group: 'Noyau Linux' },
    ])
  );

  useEffect(() => {
    savePersistedState('monitor_startup', startupItems);
  }, [startupItems]);

  useEffect(() => {
    savePersistedState('monitor_services', services);
  }, [services]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCpuHistory((prev) => [...prev.slice(1), Math.max(4, Math.min(48, prev[prev.length - 1] + (Math.random() * 6 - 3)))]);
      setGpuHistory((prev) => [...prev.slice(1), Math.max(3, Math.min(40, prev[prev.length - 1] + (Math.random() * 5 - 2.5)))]);
      setDiskHistory((prev) => [...prev.slice(1), Math.max(1, Math.min(35, Math.round(Math.random() * 14 + 2)))]);
      setNetHistory((prev) => [...prev.slice(1), Math.max(5, Math.min(95, Math.round(prev[prev.length - 1] + (Math.random() * 14 - 7))))]);
    }, 1100);
    return () => clearInterval(interval);
  }, []);

  const totalCpu = processes.reduce((sum, p) => sum + p.cpu, 0);
  const rawRamMb = processes.reduce((sum, p) => sum + p.memoryMb, 0);
  const turboSavings = turboActive ? 110 : 0;
  const totalRamMb = Math.max(240, rawRamMb - ramFreedMb - turboSavings);
  const ramPercentage = ((totalRamMb / 32768) * 100).toFixed(1);

  const filteredProcesses = processes
    .filter((p) => subsystemFilter === 'Tous' || p.subsystem === subsystemFilter)
    .filter(
      (p) =>
        !search.trim() ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        String(p.pid).includes(search)
    )
    .sort((a, b) => (sortBy === 'pid' ? a.pid - b.pid : b[sortBy] - a[sortBy]));

  const estimatedBootSec = (
    1.15 +
    startupItems.filter((s) => s.enabled).reduce((acc, s) => acc + s.bootMs, 0) / 1000
  ).toFixed(2);

  const handleRunNewTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskInput.trim()) return;
    if (onLaunchNewTask) {
      onLaunchNewTask(newTaskInput.trim());
    }
    setNewTaskInput('');
    setShowRunBar(false);
  };

  const handlePurgeRam = () => {
    const freed = Math.min(180, Math.max(48, Math.round(totalRamMb * 0.22)));
    setRamFreedMb((prev) => Math.min(rawRamMb - 240, prev + freed));
    onNotify?.(`Cache mémoire Linux/Win32 purgé : ${freed} Mo de RAM immédiatement libérés.`);
  };

  const toggleService = (svcName: string) => {
    setServices((prev) =>
      prev.map((s) => {
        if (s.name !== svcName) return s;
        if (s.pid === 1) return s;
        const nextStatus = s.status === 'Actif' ? 'Arrêté' : 'Actif';
        onNotify?.(`Service ${svcName} ${nextStatus === 'Actif' ? 'démarré' : 'arrêté'}.`);
        return {
          ...s,
          status: nextStatus,
          pid: nextStatus === 'Actif' ? Math.floor(1200 + Math.random() * 4000) : null,
        };
      })
    );
  };

  const renderSparkline = (data: number[], strokeColor: string, fillColor: string, maxVal = 100) => {
    const width = 460;
    const height = 135;
    const pts = data.map((v, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = height - (Math.min(maxVal, v) / maxVal) * (height - 14) - 6;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    const areaPts = `0,${height} ${pts.join(' ')} ${width},${height}`;

    return (
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-36 rounded-sm bg-[#040a18]/65 border border-cyan-400/25">
        {/* Horizontal grid lines */}
        {[0.25, 0.5, 0.75].map((ratio) => (
          <line
            key={ratio}
            x1="0"
            y1={height * ratio}
            x2={width}
            y2={height * ratio}
            stroke="rgba(0,240,255,0.1)"
            strokeWidth="1"
          />
        ))}
        <polygon points={areaPts} fill={fillColor} />
        <polyline points={pts.join(' ')} fill="none" stroke={strokeColor} strokeWidth="2.4" strokeLinejoin="round" />
      </svg>
    );
  };

  const tabs: { id: TaskTab; label: string; icon: React.ReactNode }[] = [
    { id: 'processes', label: `Processus (${processes.length})`, icon: <Activity className="w-3.5 h-3.5" /> },
    { id: 'performance', label: 'Performances Temps Réel', icon: <Cpu className="w-3.5 h-3.5" /> },
    { id: 'startup', label: 'Démarrage', icon: <Zap className="w-3.5 h-3.5" /> },
    { id: 'services', label: 'Services systemd', icon: <Server className="w-3.5 h-3.5" /> },
  ];

  const currentMetricVal = {
    cpu: `${cpuHistory[cpuHistory.length - 1].toFixed(1)}%`,
    ram: `${totalRamMb} Mo (${ramPercentage}%)`,
    gpu: `${gpuHistory[gpuHistory.length - 1].toFixed(0)}% · 41°C`,
    disk: `${diskHistory[diskHistory.length - 1]} Mo/s`,
    net: `${netHistory[netHistory.length - 1]} Mbps`,
  }[selectedMetric];

  return (
    <div className="flex flex-col h-full text-slate-900 dark:text-slate-100">
      {/* Top Task Manager Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-200/60 dark:border-cyan-400/20 bg-white/35 dark:bg-[#050c1d]/45">
        <div className="flex items-center gap-1 flex-wrap">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-sm text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-cyan-400 text-slate-950 font-bold'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-white/40 dark:hover:bg-cyan-400/15'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setShowRunBar((v) => !v)}
            className="px-2.5 py-1.5 rounded-sm text-xs font-bold bg-white/50 dark:bg-[#081226]/65 border border-slate-300/60 dark:border-cyan-400/30 hover:border-cyan-400 flex items-center gap-1.5"
          >
            <Play className="w-3 h-3 text-cyan-400" />
            <span>Exécuter une tâche</span>
          </button>
          <button
            onClick={handlePurgeRam}
            className="px-2.5 py-1.5 rounded-sm text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-400/35 hover:bg-emerald-500/30 flex items-center gap-1.5"
            title="Vider le cache RAM inutilisé (echo 3 > /proc/sys/vm/drop_caches)"
          >
            <Trash2 className="w-3 h-3" />
            <span>Libérer RAM</span>
          </button>
        </div>
      </div>

      {/* Optional "Run New Task" Drawer (Windows Ctrl+Shift+Esc -> Run new task) */}
      {showRunBar && (
        <form
          onSubmit={handleRunNewTask}
          className="px-4 py-2.5 border-b border-cyan-400/30 bg-cyan-500/10 flex flex-wrap items-center gap-2 text-xs"
        >
          <span className="font-bold text-cyan-300">Nouvelle tâche (.exe ou Linux) :</span>
          <input
            type="text"
            value={newTaskInput}
            onChange={(e) => setNewTaskInput(e.target.value)}
            placeholder="Ex: SteamSetup.exe, blender, powershell, studio..."
            className="flex-1 min-w-[200px] px-2.5 py-1 rounded-sm bg-[#060d1f]/80 border border-cyan-400/35 text-cyan-50 focus:outline-none focus:border-cyan-400"
            autoFocus
          />
          <button
            type="submit"
            className="px-3 py-1 rounded-sm bg-cyan-400 text-slate-950 font-bold"
          >
            Lancer
          </button>
        </form>
      )}

      {/* =====================================================================
          TAB 1: PROCESSES
          ===================================================================== */}
      {activeTab === 'processes' && (
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Quick Telemetry Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 px-4 py-3 border-b border-slate-200/60 dark:border-cyan-400/15 text-xs">
            <div className="p-2.5 rounded-sm border border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45">
              <div className="text-[10px] text-slate-500 dark:text-slate-400">CPU Ryzen 7800X3D</div>
              <div className="text-base font-bold font-mono text-cyan-500 dark:text-cyan-300">
                {totalCpu.toFixed(1)}%
              </div>
            </div>
            <div className="p-2.5 rounded-sm border border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45">
              <div className="text-[10px] text-slate-500 dark:text-slate-400">Mémoire DDR5 (32 Go)</div>
              <div className="text-base font-bold font-mono text-emerald-500 dark:text-emerald-400">
                {totalRamMb} Mo <span className="text-[11px] font-normal">({ramPercentage}%)</span>
              </div>
            </div>
            <div className="p-2.5 rounded-sm border border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45">
              <div className="text-[10px] text-slate-500 dark:text-slate-400">GPU RTX 4080 SUPER</div>
              <div className="text-base font-bold font-mono text-fuchsia-500 dark:text-fuchsia-400">
                {gpuHistory[gpuHistory.length - 1].toFixed(0)}% · 41°C
              </div>
            </div>
            <div className="p-2.5 rounded-sm border border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45">
              <div className="text-[10px] text-slate-500 dark:text-slate-400">Pont Win32 Proton</div>
              <div className="text-sm font-bold text-amber-500 dark:text-[#fcee0a]">
                {protonBridgeEnabled ? 'Actif · 0.14 ms' : 'POSIX Pur'}
              </div>
            </div>
          </div>

          {/* Search & Subsystem Filter */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-b border-slate-200/60 dark:border-cyan-400/15 text-xs">
            <div className="flex items-center gap-1 flex-wrap">
              {['Tous', 'Linux Kernel', 'Win32 Proton', 'Wayland Fluent'].map((sub) => (
                <button
                  key={sub}
                  onClick={() => setSubsystemFilter(sub)}
                  className={`px-2.5 py-1 rounded-sm font-semibold transition-colors ${
                    subsystemFilter === sub
                      ? 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 border border-cyan-400/40'
                      : 'text-slate-500 dark:text-slate-300 hover:bg-white/30 dark:hover:bg-cyan-400/10'
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex items-center">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filtrer processus ou PID..."
                  className="pl-7 pr-2.5 py-1 rounded-sm bg-white/50 dark:bg-[#081226]/65 border border-slate-300/60 dark:border-cyan-400/25 focus:border-cyan-400 focus:outline-none w-44"
                />
              </div>
              <button
                onClick={onRestoreProcesses}
                className="px-2.5 py-1 rounded-sm bg-white/40 dark:bg-[#081226]/65 border border-slate-300/60 dark:border-cyan-400/25 hover:border-cyan-400 flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Restaurer</span>
              </button>
            </div>
          </div>

          {/* Interactive Process Table */}
          <div className="flex-1 overflow-y-auto px-4 py-2">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/70 dark:border-cyan-400/20 text-[11px] text-slate-500 dark:text-cyan-300/80">
                  <th className="pb-2">
                    <button onClick={() => setSortBy('pid')} className="inline-flex items-center gap-1 hover:text-cyan-300">
                      PID <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="pb-2">Nom du processus / démon</th>
                  <th className="pb-2">Couche</th>
                  <th className="pb-2">Priorité</th>
                  <th className="pb-2 text-right">
                    <button onClick={() => setSortBy('cpu')} className="inline-flex items-center gap-1 hover:text-cyan-300">
                      CPU % <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="pb-2 text-right">
                    <button onClick={() => setSortBy('memoryMb')} className="inline-flex items-center gap-1 hover:text-cyan-300">
                      Mémoire <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="pb-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/40 dark:divide-cyan-400/15 text-xs tabular-nums">
                {filteredProcesses.map((proc) => (
                  <tr key={proc.pid} className="hover:bg-cyan-400/8">
                    <td className="py-2 pr-2 font-mono text-cyan-600 dark:text-cyan-300 font-bold">{proc.pid}</td>
                    <td className="py-2 pr-2 font-semibold text-slate-900 dark:text-white">{proc.name}</td>
                    <td className="py-2 pr-2 text-[11px] text-slate-500 dark:text-slate-300">{proc.subsystem}</td>
                    <td className="py-2 pr-2">
                      <select
                        value={priorities[proc.pid] || 'Normale'}
                        onChange={(e) => {
                          setPriorities((prev) => ({ ...prev, [proc.pid]: e.target.value }));
                          onNotify?.(`Priorité de PID ${proc.pid} réglée sur « ${e.target.value} ».`);
                        }}
                        className="text-[11px] px-1.5 py-0.5 rounded-xs bg-white/50 dark:bg-[#081226]/70 border border-slate-300/60 dark:border-cyan-400/20"
                      >
                        <option>Temps réel</option>
                        <option>Haute</option>
                        <option>Normale</option>
                        <option>Basse</option>
                      </select>
                    </td>
                    <td className="py-2 pr-2 text-right font-mono">{proc.cpu.toFixed(1)}%</td>
                    <td className="py-2 pr-2 text-right font-mono">{proc.memoryMb} Mo</td>
                    <td className="py-2 text-right">
                      {proc.pid !== 1 ? (
                        <button
                          onClick={() => onTerminateProcess(proc.pid)}
                          className="text-rose-500 dark:text-rose-400 hover:underline inline-flex items-center gap-1 text-[11px] font-semibold"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Fin de tâche</span>
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400">Noyau</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 2: REAL-TIME PERFORMANCE GRAPHS (CPU, RAM, GPU, DISK, NET)
          ===================================================================== */}
      {activeTab === 'performance' && (
        <div className="flex-1 flex overflow-hidden">
          <aside className="w-52 shrink-0 border-r border-slate-200/60 dark:border-cyan-400/20 p-2.5 space-y-1.5 overflow-y-auto">
            {[
              { id: 'cpu' as const, label: 'Processeur (CPU)', val: `${cpuHistory[cpuHistory.length - 1].toFixed(1)}% · 5.0 GHz`, icon: <Cpu className="w-4 h-4 text-cyan-400" /> },
              { id: 'ram' as const, label: 'Mémoire (DDR5)', val: `${totalRamMb} Mo / 32 Go`, icon: <HardDrive className="w-4 h-4 text-emerald-400" /> },
              { id: 'gpu' as const, label: 'GPU RTX 4080S', val: `${gpuHistory[gpuHistory.length - 1].toFixed(0)}% · 41°C`, icon: <Zap className="w-4 h-4 text-fuchsia-400" /> },
              { id: 'disk' as const, label: 'SSD NVMe 0 (C:)', val: `${diskHistory[diskHistory.length - 1]} Mo/s · Btrfs`, icon: <HardDrive className="w-4 h-4 text-amber-400" /> },
              { id: 'net' as const, label: 'Wi-Fi 6E (5 GHz)', val: `${netHistory[netHistory.length - 1]} Mbps`, icon: <Wifi className="w-4 h-4 text-sky-400" /> },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => setSelectedMetric(m.id)}
                className={`w-full p-2.5 rounded-sm border text-left transition-all ${
                  selectedMetric === m.id
                    ? 'border-cyan-400 bg-cyan-500/15'
                    : 'border-slate-200/50 dark:border-cyan-400/15 bg-white/35 dark:bg-[#070f22]/45 hover:border-cyan-400/45'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold">
                  {m.icon}
                  <span>{m.label}</span>
                </div>
                <div className="text-[11px] font-mono text-slate-500 dark:text-cyan-300/85 mt-1">{m.val}</div>
              </button>
            ))}
          </aside>

          <div className="flex-1 p-5 overflow-y-auto space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold font-display text-slate-900 dark:text-white">
                  {selectedMetric === 'cpu' && 'AMD Ryzen 7 7800X3D — 8 Cœurs / 16 Threads (3D V-Cache)'}
                  {selectedMetric === 'ram' && 'Mémoire Vive — 32 Go DDR5-6000 EXPO (zram Actif)'}
                  {selectedMetric === 'gpu' && 'NVIDIA GeForce RTX 4080 SUPER — 16 Go GDDR6X (Vulkan 1.3)'}
                  {selectedMetric === 'disk' && 'Samsung 990 PRO 2 To NVMe PCIe 4.0 (Btrfs zstd)'}
                  {selectedMetric === 'net' && 'Intel Wi-Fi 7 BE200 / Fibre-Aether-5GHz (BBR TCP)'}
                </h3>
                <div className="text-xs font-mono text-cyan-600 dark:text-cyan-300">
                  Mesure en temps réel : {currentMetricVal}
                </div>
              </div>
            </div>

            {selectedMetric === 'cpu' && renderSparkline(cpuHistory, '#00f0ff', 'rgba(0,240,255,0.16)', 60)}
            {selectedMetric === 'ram' && renderSparkline(cpuHistory.map((v) => Math.max(2, Number(ramPercentage) + v * 0.08)), '#34d399', 'rgba(52,211,153,0.18)', 30)}
            {selectedMetric === 'gpu' && renderSparkline(gpuHistory, '#e879f9', 'rgba(232,121,249,0.18)', 60)}
            {selectedMetric === 'disk' && renderSparkline(diskHistory, '#fbbf24', 'rgba(251,191,36,0.18)', 40)}
            {selectedMetric === 'net' && renderSparkline(netHistory, '#38bdf8', 'rgba(56,189,248,0.18)', 100)}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="p-3 rounded-sm border border-slate-200/50 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45">
                <div className="text-[10px] text-slate-400">Ordonnanceur</div>
                <div className="font-mono font-bold mt-0.5">Linux 6.12 EEVDF</div>
              </div>
              <div className="p-3 rounded-sm border border-slate-200/50 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45">
                <div className="text-[10px] text-slate-400">Latence Noyau</div>
                <div className="font-mono font-bold text-emerald-400 mt-0.5">0.14 ms</div>
              </div>
              <div className="p-3 rounded-sm border border-slate-200/50 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45">
                <div className="text-[10px] text-slate-400">Threads Actifs</div>
                <div className="font-mono font-bold mt-0.5">{processes.length * 14}</div>
              </div>
              <div className="p-3 rounded-sm border border-slate-200/50 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45">
                <div className="text-[10px] text-slate-400">Temps d’activité</div>
                <div className="font-mono font-bold mt-0.5">01:42:18</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 3: STARTUP APPS (SYSTEMD-ANALYZE)
          ===================================================================== */}
      {activeTab === 'startup' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
          <div className="p-3 rounded-sm border border-cyan-400/30 bg-cyan-500/10 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-bold text-slate-900 dark:text-white">
                Temps de démarrage UEFI + Noyau {shortOs} estimé :{' '}
                <span className="font-mono text-cyan-500 dark:text-cyan-300">{estimatedBootSec} s</span>
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-300">
                Désactivez les applications inutiles au lancement pour accélérer l’ouverture de session.
              </div>
            </div>
            <span className="font-mono text-[11px] text-emerald-400 font-bold">systemd-fastboot Actif</span>
          </div>

          <div className="space-y-1.5">
            {startupItems.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-sm border border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">{item.name}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-300/80">
                    {item.publisher} · Impact :{' '}
                    <span
                      className={
                        item.impact === 'Élevé'
                          ? 'text-rose-400 font-bold'
                          : item.impact === 'Moyen'
                            ? 'text-amber-400 font-bold'
                            : 'text-emerald-400 font-bold'
                      }
                    >
                      {item.impact} (+{item.bootMs} ms)
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setStartupItems((prev) =>
                      prev.map((s) => (s.id === item.id ? { ...s, enabled: !s.enabled } : s))
                    );
                    onNotify?.(
                      `${item.name} ${!item.enabled ? 'activé' : 'désactivé'} au démarrage.`
                    );
                  }}
                  className={`px-3 py-1 rounded-sm font-bold text-[11px] transition-colors ${
                    item.enabled
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-400/40'
                      : 'bg-slate-500/20 text-slate-400 border border-slate-500/30'
                  }`}
                >
                  {item.enabled ? 'Activé' : 'Désactivé'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 4: SYSTEMD SERVICES
          ===================================================================== */}
      {activeTab === 'services' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-2 text-xs">
          {services.map((svc) => (
            <div
              key={svc.name}
              className="p-3 rounded-sm border border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-cyan-600 dark:text-cyan-300">{svc.name}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-xs bg-white/40 dark:bg-slate-800/80 text-slate-500 dark:text-slate-300">
                    {svc.group}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-300/80 mt-0.5">{svc.desc}</div>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <span
                  className={`font-mono text-[11px] font-bold ${
                    svc.status === 'Actif' ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {svc.status} {svc.pid ? `(PID ${svc.pid})` : ''}
                </span>
                {svc.pid !== 1 && (
                  <button
                    onClick={() => toggleService(svc.name)}
                    className="px-2.5 py-1 rounded-sm bg-white/50 dark:bg-[#081226]/70 border border-slate-300/60 dark:border-cyan-400/30 hover:border-cyan-400 flex items-center gap-1 font-semibold"
                  >
                    <Power className="w-3 h-3" />
                    <span>{svc.status === 'Actif' ? 'Arrêter' : 'Démarrer'}</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
