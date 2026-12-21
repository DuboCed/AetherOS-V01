import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Square,
  Cpu,
  Layers,
  Terminal,
  Box,
  Palette,
  FileSpreadsheet,
  Gamepad2,
  RefreshCw,
  CheckCircle2,
  Sliders,
  Sparkles,
  Wrench,
  FileText,
  FolderSearch,
} from 'lucide-react';
import { ExecutableTargetId, HybridPackage } from '../../types/os';
import {
  AetherSystemStatus,
  fetchRealTelemetry,
  isRunningOnAetherOsHost,
  launchNativeAetherApp,
  launchRealWineExe,
  listRealDirectory,
  RealFsItem,
} from '../../utils/localSystemBridge';

interface HybridAppRunnerProps {
  activeTarget: ExecutableTargetId;
  customBinaryName?: string;
  packages: HybridPackage[];
  onSelectTarget: (target: ExecutableTargetId, customName?: string) => void;
  onOpenCodeEditor: () => void;
}

export const HybridAppRunner: React.FC<HybridAppRunnerProps> = ({
  activeTarget,
  customBinaryName,
  packages,
  onSelectTarget,
  onOpenCodeEditor,
}) => {
  // Interactive state for Blender 4.3 (Linux ELF) & DirectX 12 RayTracing (.exe)
  const [renderEngine, setRenderEngine] = useState<'Cycles Vulkan' | 'DirectX 12 Raytracing'>('Cycles Vulkan');
  const [rotationSpeed, setRotationSpeed] = useState<number>(1.2);
  const [wireframeMode, setWireframeMode] = useState<boolean>(false);
  const [meshComplexity, setMeshComplexity] = useState<number>(3);
  const [fpsCount, setFpsCount] = useState<number>(142);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Native AetherOS Win32 / Wine64 runtime bridge state (active when served on 127.0.0.1:3411)
  const isNativeHost = isRunningOnAetherOsHost();
  const [nativeStatus, setNativeStatus] = useState<AetherSystemStatus | null>(null);
  const [exePathInput, setExePathInput] = useState<string>('');
  const [discoveredExes, setDiscoveredExes] = useState<RealFsItem[]>([]);
  const [win32Notice, setWin32Notice] = useState<string | null>(null);

  const refreshWin32Host = async () => {
    if (!isNativeHost) return;
    const st = await fetchRealTelemetry();
    if (st) {
      setNativeStatus(st);
    }
    const home = st?.homeDir;
    const candidates = [home, home ? `${home}/Downloads` : undefined, home ? `${home}/Téléchargements` : undefined, home ? `${home}/Desktop` : undefined].filter(
      (p): p is string => Boolean(p)
    );
    const found: RealFsItem[] = [];
    for (const dir of candidates) {
      const listing = await listRealDirectory(dir);
      if (listing?.ok) {
        for (const item of listing.items) {
          if (!item.isDir && ['exe', 'msi', 'bat', 'cmd'].includes(item.ext.toLowerCase())) {
            if (!found.some((x) => x.path === item.path)) {
              found.push(item);
            }
          }
        }
      }
    }
    setDiscoveredExes(found.slice(0, 12));
  };

  useEffect(() => {
    if (!isNativeHost) return;
    void refreshWin32Host();
  }, [isNativeHost]);

  const handleLaunchWin32Exe = async (targetPath: string) => {
    const clean = targetPath.trim();
    if (!clean) {
      setWin32Notice('Saisis ou sélectionne un chemin .exe / .msi dans ton dossier $HOME.');
      return;
    }
    const ok = await launchRealWineExe(clean);
    setWin32Notice(
      ok
        ? `Exécution lancée via Wine64 + DXVK (${clean.split('/').pop()}).`
        : 'Impossible de lancer le fichier (vérifie le chemin dans $HOME et les extensions .exe/.msi/.bat).'
    );
  };

  const handleWin32Tool = async (
    action: 'win32_setup' | 'win32_reset' | 'win32_cfg' | 'win32_kill' | 'win32_log',
    label: string
  ) => {
    const ok = await launchNativeAetherApp(action);
    setWin32Notice(ok ? `${label} exécuté.` : `Action indisponible (${label}).`);
    if (action === 'win32_setup' || action === 'win32_reset') {
      setTimeout(() => void refreshWin32Host(), 2000);
    }
  };

  // Interactive state for Podman & Docker Engine (Linux ELF)
  const [containers, setContainers] = useState([
    { id: 'c1', name: 'postgres-17-alpine', image: 'postgres:17-alpine', port: '5432:5432', status: 'Running', ram: '38 Mo' },
    { id: 'c2', name: 'redis-cache-io', image: 'redis:7.4-alpine', port: '6379:6379', status: 'Running', ram: '14 Mo' },
    { id: 'c3', name: 'win32-api-gateway', image: 'aether/nt-bridge:2.4', port: '8080:80', status: 'Stopped', ram: '0 Mo' },
  ]);

  // Interactive state for Affinity Designer 2 (.exe Win32 Bridge)
  const [vectorShapes, setVectorShapes] = useState([
    { id: 's1', label: 'Calque Mica Principal', color: '#0284c7', x: 70, y: 55, w: 180, h: 110, radius: 18 },
    { id: 's2', label: 'Accent Proton Vulkan', color: '#10b981', x: 180, y: 110, w: 160, h: 100, radius: 50 },
  ]);
  const [selectedShapeId, setSelectedShapeId] = useState<string>('s1');

  // Interactive state for Steam & Proton-GE (.exe Win32 Bridge)
  const [activeGame, setActiveGame] = useState<string>('CyberHorizon 2088 (DX12)');
  const [dlssEnabled, setDlssEnabled] = useState<boolean>(true);
  const [fsrFrameGen, setFsrFrameGen] = useState<boolean>(true);
  const [benchmarkRunning, setBenchmarkRunning] = useState<boolean>(true);

  // Interactive state for OnlyOffice & M365 Win32 Bridge
  const [sheetCells, setSheetCells] = useState<{ [key: string]: string }>({
    A1: 'Composant Système',
    B1: 'Sous-système',
    C1: 'Mémoire (Mo)',
    A2: 'Noyau Linux 6.12 Zen',
    B2: 'POSIX Natif',
    C2: '340',
    A3: 'Compositeur Wayland Mica',
    B3: 'Wayland ELF',
    C3: '142',
    A4: 'Pont Win32 Proton-GE',
    B4: 'NT-Syscall Bridge',
    C4: '158',
  });

  // Real-time 3D WebGL/Canvas Renderer for Blender ELF / DirectX 12 Benchmark
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let angle = 0;

    const renderFrame = () => {
      angle += 0.018 * rotationSpeed;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Background grid
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.lineWidth = 1;
      const step = 28;
      for (let x = 0; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // 3D Torus / Octahedron projection
      const cx = w / 2;
      const cy = h / 2;
      const radius = Math.min(w, h) * 0.28;
      const rings = 8 + meshComplexity * 4;

      for (let i = 0; i < rings; i++) {
        const theta = (i / rings) * Math.PI * 2 + angle;
        const x1 = cx + Math.cos(theta) * radius;
        const y1 = cy + Math.sin(theta * 2) * (radius * 0.55);
        const x2 = cx + Math.cos(theta + 0.8) * (radius * 0.65);
        const y2 = cy + Math.sin(theta + angle) * (radius * 0.65);

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle =
          renderEngine === 'Cycles Vulkan'
            ? `hsla(${195 + (i * 12) % 60}, 90%, 60%, 0.75)`
            : `hsla(${35 + (i * 15) % 50}, 95%, 60%, 0.8)`;
        ctx.lineWidth = wireframeMode ? 1.2 : 2.6;
        ctx.stroke();

        if (!wireframeMode) {
          ctx.beginPath();
          ctx.arc(x1, y1, 3.5, 0, Math.PI * 2);
          ctx.fillStyle = renderEngine === 'Cycles Vulkan' ? '#38bdf8' : '#f59e0b';
          ctx.fill();
        }
      }

      animId = requestAnimationFrame(renderFrame);
    };

    animId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(animId);
  }, [rotationSpeed, wireframeMode, meshComplexity, renderEngine, activeTarget]);

  // Subtle FPS counter jitter
  useEffect(() => {
    const timer = setInterval(() => {
      const base = dlssEnabled ? 158 : 118;
      setFpsCount(base + Math.floor(Math.random() * 9));
    }, 1200);
    return () => clearInterval(timer);
  }, [dlssEnabled]);

  const activePkg = packages.find((p) => p.id === activeTarget);
  const isWin32 =
    activeTarget === 'pkg-steam-proton' ||
    activeTarget === 'pkg-affinity' ||
    activeTarget === 'pkg-cyber-dx12' ||
    (customBinaryName && customBinaryName.toLowerCase().endsWith('.exe'));

  const totalRamCalc =
    (Number(sheetCells.C2) || 0) +
    (Number(sheetCells.C3) || 0) +
    (Number(sheetCells.C4) || 0);

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-100">
      {/* Top Execution Header showing Syscall & Graphics Translation Layer */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-slate-800 bg-slate-900/90">
        <div className="flex items-center gap-3">
          <div
            className={`px-2.5 py-1 rounded-md text-xs font-mono font-semibold ${
              isWin32
                ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
            }`}
          >
            {isWin32 ? 'WIN32 PE32+ (.EXE) -> PROTON VULKAN' : 'LINUX ELF 64-BIT -> WAYLAND NATIVE'}
          </div>
          <div>
            <div className="text-xs font-bold text-white">
              {customBinaryName || activePkg?.name || 'Application Hybride'}
            </div>
            <div className="text-[11px] text-slate-400 font-mono">
              {isWin32
                ? 'Traduction Syscall NT -> Linux 6.12 · DirectX 12 VKD3D Actif · 0 VM'
                : 'Exécution directe Noyau Linux 6.12 Zen · Wayland DMA-BUF'}
            </div>
          </div>
        </div>

        {/* Switch between installed Linux & Windows apps */}
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] text-slate-400">Changer d’appli en cours :</span>
          <select
            value={activeTarget}
            onChange={(e) => onSelectTarget(e.target.value as ExecutableTargetId)}
            className="px-2.5 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-sky-500"
          >
            <option value="pkg-blender">[Linux ELF] Blender Studio 4.3 (3D Viewport)</option>
            <option value="pkg-steam-proton">[Windows .exe] Steam & Proton-GE DX12</option>
            <option value="pkg-affinity">[Windows .exe] Affinity Designer 2 Studio</option>
            <option value="pkg-docker">[Linux ELF] Podman & Docker Engine</option>
            <option value="pkg-office">[Hybride] OnlyOffice & Tableur M365</option>
            <option value="pkg-cyber-dx12">[Windows .exe] DirectX 12 RayTracing Benchmark</option>
            <option value="pkg-powertoys">[Hybride] Aether PowerToys (FancyZones)</option>
          </select>
        </div>
      </div>

      {/* Main Interactive Application Workspace */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {isNativeHost && (
          <div className="rounded-xl border border-amber-500/35 bg-slate-900/85 p-3.5 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-bold text-amber-300 flex items-center gap-1.5">
                  <Cpu className="w-4 h-4" />
                  Moteur Win32 / Wine64 Natif (~/.aetheros-wine)
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5 font-mono">
                  Wine: {nativeStatus?.wineReady ? 'OK' : 'Absent'} · Préfixe:{' '}
                  {nativeStatus?.win32PrefixReady
                    ? 'Complet (vcrun2022 + DXVK)'
                    : nativeStatus?.win32PrefixInitialized
                    ? 'Base Win64 initialisée'
                    : 'Auto-init au lancement'}{' '}
                  · DXVK: {nativeStatus?.dxvkReady ? 'Actif' : 'Standard'}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={() => void handleWin32Tool('win32_setup', 'Installation Runtimes vcrun2022 + DXVK')}
                  className="px-2.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Installer Runtimes (vcrun2022/DXVK)
                </button>
                <button
                  onClick={() => void handleWin32Tool('win32_cfg', 'Configuration winecfg')}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center gap-1"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  winecfg
                </button>
                <button
                  onClick={() => void handleWin32Tool('win32_log', 'Ouverture journal Wine')}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center gap-1"
                >
                  <FileText className="w-3.5 h-3.5" />
                  Logs Wine
                </button>
                <button
                  onClick={() => void handleWin32Tool('win32_kill', 'Arrêt processus Win32')}
                  className="px-2.5 py-1.5 rounded-lg bg-rose-950/70 hover:bg-rose-900/80 border border-rose-500/40 text-rose-200 flex items-center gap-1"
                >
                  <Square className="w-3 h-3" />
                  Stopper .exe
                </button>
                <button
                  onClick={() => void handleWin32Tool('win32_reset', 'Réinitialisation préfixe Win64')}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 flex items-center gap-1"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Réparer Préfixe
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={exePathInput}
                onChange={(e) => setExePathInput(e.target.value)}
                placeholder={`${nativeStatus?.homeDir || '/home/liveuser'}/Downloads/setup.exe`}
                className="flex-1 min-w-[240px] px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 font-mono focus:outline-none focus:border-amber-500"
              />
              <button
                onClick={() => void handleLaunchWin32Exe(exePathInput)}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold flex items-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5" />
                Exécuter .exe / .msi
              </button>
              <button
                onClick={() => void refreshWin32Host()}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1"
                title="Scanner $HOME / Downloads / Desktop"
              >
                <FolderSearch className="w-3.5 h-3.5" />
                Scanner
              </button>
            </div>

            {discoveredExes.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-slate-400 mr-1">Détectés dans $HOME :</span>
                {discoveredExes.map((item) => (
                  <button
                    key={item.path}
                    onClick={() => {
                      setExePathInput(item.path);
                      void handleLaunchWin32Exe(item.path);
                    }}
                    className="px-2 py-1 rounded bg-slate-950 hover:bg-amber-500/15 border border-slate-800 hover:border-amber-500/40 text-amber-300 font-mono text-[11px]"
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            )}

            {win32Notice && <div className="text-[11px] text-sky-300 font-mono">{win32Notice}</div>}
          </div>
        )}
        {/* 1. BLENDER 4.3 (LINUX ELF) OR DIRECTX 12 BENCHMARK (WINDOWS .EXE) */}
        {(activeTarget === 'pkg-blender' ||
          activeTarget === 'pkg-cyber-dx12' ||
          activeTarget === 'custom-bin') && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-full">
            <div className="lg:col-span-8 flex flex-col rounded-xl border border-slate-800 bg-slate-900/60 overflow-hidden">
              <div className="flex items-center justify-between px-3.5 py-2 border-b border-slate-800 text-xs">
                <div className="flex items-center gap-2">
                  <Box className="w-4 h-4 text-sky-400" />
                  <span className="font-semibold">
                    {activeTarget === 'pkg-blender'
                      ? 'Blender 4.3 Viewport — Scène Géométrique Temps Réel'
                      : `Rendu DirectX 12 -> Vulkan 1.3 (${customBinaryName || 'StudioRender_DX12.exe'})`}
                  </span>
                </div>
                <div className="font-mono text-emerald-400 tabular-nums">
                  {fpsCount} FPS · Latence Frame : {(1000 / fpsCount).toFixed(1)} ms
                </div>
              </div>

              <div className="flex-1 relative flex items-center justify-center bg-slate-950 p-2">
                <canvas
                  ref={canvasRef}
                  width={560}
                  height={320}
                  className="w-full h-full max-h-[340px] object-contain"
                />
              </div>
            </div>

            <div className="lg:col-span-4 space-y-3">
              <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/70 space-y-3 text-xs">
                <div className="font-bold text-white">Contrôles Moteur 3D & GPU</div>

                <div>
                  <label className="block text-slate-400 mb-1">API Graphique Matérielle</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() => setRenderEngine('Cycles Vulkan')}
                      className={`py-1.5 px-2 rounded-lg font-medium border text-center transition-colors ${
                        renderEngine === 'Cycles Vulkan'
                          ? 'bg-sky-600/20 border-sky-500 text-sky-300'
                          : 'border-slate-800 text-slate-400'
                      }`}
                    >
                      Linux Vulkan
                    </button>
                    <button
                      onClick={() => setRenderEngine('DirectX 12 Raytracing')}
                      className={`py-1.5 px-2 rounded-lg font-medium border text-center transition-colors ${
                        renderEngine === 'DirectX 12 Raytracing'
                          ? 'bg-amber-600/20 border-amber-500 text-amber-300'
                          : 'border-slate-800 text-slate-400'
                      }`}
                    >
                      DX12 VKD3D
                    </button>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-slate-400 mb-1">
                    <span>Vitesse de simulation</span>
                    <span className="font-mono">{rotationSpeed.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.2"
                    max="3.0"
                    step="0.2"
                    value={rotationSpeed}
                    onChange={(e) => setRotationSpeed(parseFloat(e.target.value))}
                    className="w-full accent-sky-500"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-slate-400 mb-1">
                    <span>Subdivision Maillage</span>
                    <span className="font-mono">Niveau {meshComplexity}</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="6"
                    step="1"
                    value={meshComplexity}
                    onChange={(e) => setMeshComplexity(parseInt(e.target.value, 10))}
                    className="w-full accent-emerald-500"
                  />
                </div>

                <button
                  onClick={() => setWireframeMode((v) => !v)}
                  className="w-full py-2 rounded-lg border border-slate-700 hover:bg-slate-800 font-medium transition-colors"
                >
                  {wireframeMode ? 'Afficher Sommets & Shaders' : 'Basculer Mode Fil de Fer (Wireframe)'}
                </button>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/40 space-y-1.5 text-[11px] font-mono text-slate-400">
                <div className="text-slate-200 font-semibold">Télémétrie Pont Noyau :</div>
                <div>• Appels système traduits : 0 perte CPU</div>
                <div>• Compilateur Shader : ACO / LLVM Temps-Réel</div>
                <div>• Mémoire VRAM allouée : 1 420 Mo</div>
              </div>
            </div>
          </div>
        )}

        {/* 2. STEAM & PROTON-GE 9.20 (WINDOWS .EXE GAMING RUNTIME) */}
        {activeTarget === 'pkg-steam-proton' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                { title: 'CyberHorizon 2088 (DX12)', api: 'DirectX 12 -> VKD3D', fps: '154 FPS', antiCheat: 'EasyAntiCheat Pont Linux OK' },
                { title: 'Elden Realm: Shadow (.exe)', api: 'DirectX 12 -> VKD3D', fps: '120 FPS', antiCheat: 'Kernel Bridge Actif' },
                { title: 'Counter-Strike 2 Native', api: 'Vulkan 1.3 POSIX', fps: '310 FPS', antiCheat: 'VAC Linux Natif' },
              ].map((game) => {
                const selected = activeGame === game.title;
                return (
                  <button
                    key={game.title}
                    onClick={() => {
                      setActiveGame(game.title);
                      setBenchmarkRunning(true);
                    }}
                    className={`p-4 rounded-xl border text-left transition-all ${
                      selected
                        ? 'border-amber-500 bg-amber-500/10'
                        : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs text-amber-400 font-mono mb-1">
                      <span>{game.api}</span>
                      <span>{game.fps}</span>
                    </div>
                    <div className="text-sm font-bold text-white mb-1">{game.title}</div>
                    <div className="text-[11px] text-emerald-400">{game.antiCheat}</div>
                  </button>
                );
              })}
            </div>

            <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/70 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs text-amber-400 font-mono">
                  INSTANCE WIN32 EN COURS : {activeGame}
                </div>
                <div className="text-sm font-bold text-white">
                  Pipeline Proton-GE 9.20 · Traduction DirectStorage & RayTracing vers Vulkan
                </div>
                <div className="text-xs text-slate-400">
                  Les exécutables Windows tournent à pleine vitesse matérielle sans machine virtuelle Windows.
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <button
                  onClick={() => setDlssEnabled((v) => !v)}
                  className={`px-3 py-1.5 rounded-lg font-medium border transition-colors ${
                    dlssEnabled
                      ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300'
                      : 'border-slate-700 text-slate-400'
                  }`}
                >
                  DXVK Async Shaders : {dlssEnabled ? 'ON' : 'OFF'}
                </button>
                <button
                  onClick={() => setFsrFrameGen((v) => !v)}
                  className={`px-3 py-1.5 rounded-lg font-medium border transition-colors ${
                    fsrFrameGen
                      ? 'bg-sky-600/20 border-sky-500 text-sky-300'
                      : 'border-slate-700 text-slate-400'
                  }`}
                >
                  Mode Faible Latence Zen : {fsrFrameGen ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 3. AFFINITY DESIGNER 2 (WINDOWS .EXE GRAPHIC SUITE) */}
        {activeTarget === 'pkg-affinity' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-full">
            <div className="lg:col-span-8 rounded-xl border border-slate-800 bg-slate-900/80 p-4 flex flex-col justify-between min-h-[320px]">
              <div className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-800 pb-2">
                <span>Plan de travail Vectoriel — AffinityDesigner2.exe (Pont Direct3D 11 &rarr; Vulkan)</span>
                <span className="font-mono text-amber-400">Zoom 100% · GPU Accéléré</span>
              </div>

              {/* Interactive Vector Canvas */}
              <div className="relative flex-1 my-3 rounded-lg bg-slate-950 border border-slate-800 overflow-hidden min-h-[230px]">
                {vectorShapes.map((shape) => (
                  <div
                    key={shape.id}
                    onClick={() => setSelectedShapeId(shape.id)}
                    style={{
                      left: `${shape.x}px`,
                      top: `${shape.y}px`,
                      width: `${shape.w}px`,
                      height: `${shape.h}px`,
                      backgroundColor: shape.color,
                      borderRadius: `${shape.radius}px`,
                    }}
                    className={`absolute cursor-pointer transition-all flex items-center justify-center text-xs font-bold text-white shadow-lg ${
                      selectedShapeId === shape.id ? 'ring-2 ring-white' : 'opacity-85'
                    }`}
                  >
                    {shape.label}
                  </div>
                ))}
              </div>

              <div className="text-[11px] text-slate-400">
                Cliquez sur un calque vectoriel pour modifier sa couleur, son rayon de courbure ou sa géométrie en temps réel.
              </div>
            </div>

            <div className="lg:col-span-4 p-4 rounded-xl border border-slate-800 bg-slate-900/70 space-y-4 text-xs">
              <div className="font-bold text-white">Inspecteur de Calque Win32</div>
              {vectorShapes
                .filter((s) => s.id === selectedShapeId)
                .map((shape) => (
                  <div key={shape.id} className="space-y-3">
                    <div>
                      <label className="block text-slate-400 mb-1">Nom du calque</label>
                      <input
                        type="text"
                        value={shape.label}
                        onChange={(e) =>
                          setVectorShapes((prev) =>
                            prev.map((s) =>
                              s.id === shape.id ? { ...s, label: e.target.value } : s
                            )
                          )
                        }
                        className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-800 text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-1">Couleur d’accent</label>
                      <div className="flex items-center gap-2">
                        {['#0284c7', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'].map((col) => (
                          <button
                            key={col}
                            onClick={() =>
                              setVectorShapes((prev) =>
                                prev.map((s) =>
                                  s.id === shape.id ? { ...s, color: col } : s
                                )
                              )
                            }
                            style={{ backgroundColor: col }}
                            className={`w-6 h-6 rounded-full ${
                              shape.color === col ? 'ring-2 ring-white' : ''
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-slate-400 mb-1">
                        <span>Rayon d’arrondi</span>
                        <span className="font-mono">{shape.radius}px</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="60"
                        value={shape.radius}
                        onChange={(e) =>
                          setVectorShapes((prev) =>
                            prev.map((s) =>
                              s.id === shape.id
                                ? { ...s, radius: parseInt(e.target.value, 10) }
                                : s
                            )
                          )
                        }
                        className="w-full accent-sky-500"
                      />
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* 4. PODMAN & DOCKER ENGINE (LINUX NATIVE ELF) */}
        {activeTarget === 'pkg-docker' && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-950/20 flex items-center justify-between text-xs">
              <div>
                <div className="font-bold text-emerald-300">
                  Conteneurs Linux Natifs (cgroups v2 + namespaces) — Zéro VM Hyper-V
                </div>
                <div className="text-slate-400">
                  Contrairement à Docker Desktop sous Windows qui consomme 2.5 Go de RAM dans une VM WSL2, vos conteneurs partagent directement le noyau d’AetherOS.
                </div>
              </div>
              <button
                onClick={() =>
                  setContainers((prev) => [
                    ...prev,
                    {
                      id: `c-${Date.now()}`,
                      name: `worker-node-${prev.length + 1}`,
                      image: 'node:22-alpine',
                      port: `300${prev.length}:3000`,
                      status: 'Running',
                      ram: '22 Mo',
                    },
                  ])
                }
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-lg whitespace-nowrap shrink-0"
              >
                + Déployer Conteneur
              </button>
            </div>

            <div className="border border-slate-800 rounded-xl overflow-hidden text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900 text-slate-400 border-b border-slate-800">
                    <th className="py-2.5 px-3">Nom du Conteneur</th>
                    <th className="py-2.5 px-3">Image OCI</th>
                    <th className="py-2.5 px-3">Ports</th>
                    <th className="py-2.5 px-3">RAM</th>
                    <th className="py-2.5 px-3">État</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 font-mono">
                  {containers.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-900/50">
                      <td className="py-2.5 px-3 font-semibold text-white">{c.name}</td>
                      <td className="py-2.5 px-3 text-sky-400">{c.image}</td>
                      <td className="py-2.5 px-3 text-slate-400">{c.port}</td>
                      <td className="py-2.5 px-3 text-slate-300">{c.ram}</td>
                      <td className="py-2.5 px-3">
                        <span className={c.status === 'Running' ? 'text-emerald-400' : 'text-slate-500'}>
                          {c.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          onClick={() =>
                            setContainers((prev) =>
                              prev.map((item) =>
                                item.id === c.id
                                  ? {
                                      ...item,
                                      status: item.status === 'Running' ? 'Stopped' : 'Running',
                                      ram: item.status === 'Running' ? '0 Mo' : '28 Mo',
                                    }
                                  : item
                              )
                            )
                          }
                          className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200"
                        >
                          {c.status === 'Running' ? 'Stop' : 'Start'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 5. ONLYOFFICE & MICROSOFT 365 BRIDGE */}
        {activeTarget === 'pkg-office' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs bg-slate-900 p-3 rounded-xl border border-slate-800">
              <span>Feuille de calcul : <strong>Comparatif_Allocation_Memoire.xlsx</strong> (Moteur VBA Win32 + Sandbox Flatpak)</span>
              <span className="font-mono text-emerald-400">
                Total RAM Calculé (C2+C3+C4) = {totalRamCalc} Mo
              </span>
            </div>

            <div className="border border-slate-800 rounded-xl overflow-hidden text-xs">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-slate-900 text-slate-400 border-b border-slate-800 font-mono">
                    <th className="py-2 px-3 w-12 border-r border-slate-800">#</th>
                    <th className="py-2 px-3 border-r border-slate-800">Colonne A</th>
                    <th className="py-2 px-3 border-r border-slate-800">Colonne B</th>
                    <th className="py-2 px-3">Colonne C (Éditable)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {[1, 2, 3, 4].map((row) => (
                    <tr key={row}>
                      <td className="py-2 px-3 font-mono text-slate-500 bg-slate-900/60 border-r border-slate-800">
                        {row}
                      </td>
                      {['A', 'B', 'C'].map((col) => {
                        const key = `${col}${row}`;
                        return (
                          <td key={key} className="p-0 border-r border-slate-800">
                            <input
                              type="text"
                              value={sheetCells[key] || ''}
                              onChange={(e) =>
                                setSheetCells((prev) => ({ ...prev, [key]: e.target.value }))
                              }
                              className="w-full px-3 py-2 bg-transparent text-slate-200 focus:bg-slate-900 focus:outline-none font-mono"
                            />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 6. VS CODE OR POWERTOYS */}
        {(activeTarget === 'pkg-vscode' || activeTarget === 'pkg-powertoys') && (
          <div className="p-6 rounded-xl border border-slate-800 bg-slate-900/60 text-center space-y-3">
            <div className="text-sm font-bold text-white">
              {activeTarget === 'pkg-vscode'
                ? 'VS Code Native (Wayland + WSL/Win32 Debugger)'
                : 'Aether PowerToys (FancyZones + Lanceur Omnibox)'}
            </div>
            <p className="text-xs text-slate-400 max-w-lg mx-auto">
              {activeTarget === 'pkg-vscode'
                ? 'Éditez directement les fichiers de votre système de fichiers hybride (/home/cedric et C:\\Users\\cedric) avec Aether Code.'
                : 'Utilisez le bouton Auto-Tiling de la barre des tâches ou le lanceur Démarrer pour ancrer vos fenêtres instantanément.'}
            </p>
            <button
              onClick={onOpenCodeEditor}
              className="px-4 py-2 text-xs font-medium bg-sky-600 hover:bg-sky-500 text-white rounded-lg"
            >
              Ouvrir l’Éditeur Aether Code
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
