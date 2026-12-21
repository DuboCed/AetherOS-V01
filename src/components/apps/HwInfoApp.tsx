import React, { useState } from 'react';
import {
  Cpu,
  Activity,
  RotateCcw,
  Download,
  Thermometer,
  Zap,
  Layers,
  CheckCircle2,
} from 'lucide-react';
import { AppBrandIcon } from '../BrandIcons';

interface SensorRow {
  category: string;
  sensor: string;
  current: string;
  min: string;
  max: string;
  avg: string;
  accent?: 'emerald' | 'sky' | 'amber' | 'rose';
}

interface HwInfoAppProps {
  onNotify: (msg: string) => void;
}

export const HwInfoApp: React.FC<HwInfoAppProps> = ({ onNotify }) => {
  const [activeTab, setActiveTab] = useState<'summary' | 'sensors'>('summary');
  const [sensors, setSensors] = useState<SensorRow[]>([
    {
      category: 'CPU : AMD Ryzen 9 7950X3D (Zen 4 · 3D V-Cache)',
      sensor: 'Horloge Effective Moyenne (16 Cœurs / 32 Threads)',
      current: '5 250,0 MHz',
      min: '3 600,0 MHz',
      max: '5 750,0 MHz',
      avg: '4 980,0 MHz',
      accent: 'sky',
    },
    {
      category: 'CPU : AMD Ryzen 9 7950X3D (Zen 4 · 3D V-Cache)',
      sensor: 'CPU (Tctl/Tdie) Température Package',
      current: '46,8 °C',
      min: '38,2 °C',
      max: '68,4 °C',
      avg: '47,5 °C',
      accent: 'emerald',
    },
    {
      category: 'CPU : AMD Ryzen 9 7950X3D (Zen 4 · 3D V-Cache)',
      sensor: 'Tension Core VID / SVI3 TFN (Vcore)',
      current: '1,185 V',
      min: '0,940 V',
      max: '1,295 V',
      avg: '1,160 V',
    },
    {
      category: 'CPU : AMD Ryzen 9 7950X3D (Zen 4 · 3D V-Cache)',
      sensor: 'Consommation Package CPU (PPT)',
      current: '54,2 W',
      min: '28,0 W',
      max: '142,6 W',
      avg: '58,9 W',
      accent: 'amber',
    },
    {
      category: 'GPU : NVIDIA GeForce RTX 4080 Super (Pilote Hybride 565.77)',
      sensor: 'Fréquence GPU Core / Shaders Vulkan-DX12',
      current: '2 640,0 MHz',
      min: '210,0 MHz',
      max: '2 820,0 MHz',
      avg: '2 490,0 MHz',
      accent: 'sky',
    },
    {
      category: 'GPU : NVIDIA GeForce RTX 4080 Super (Pilote Hybride 565.77)',
      sensor: 'Température GPU / Jonction GDDR6X',
      current: '42,0 °C / 50,0 °C',
      min: '34,0 °C',
      max: '65,0 °C',
      avg: '43,2 °C',
      accent: 'emerald',
    },
    {
      category: 'GPU : NVIDIA GeForce RTX 4080 Super (Pilote Hybride 565.77)',
      sensor: 'Mémoire VRAM Allouée (DirectX 12 + Wayland)',
      current: '2 140 Mo / 16 384 Mo',
      min: '820 Mo',
      max: '9 420 Mo',
      avg: '2 310 Mo',
    },
    {
      category: 'Carte Mère : ASUS ROG Crosshair X670E Hero & DDR5 EXPO',
      sensor: 'Mémoire Système DDR5-6000 CL30 (Au repos AetherOS)',
      current: '640 Mo / 65 536 Mo (1,0 %)',
      min: '612 Mo',
      max: '4 820 Mo',
      avg: '780 Mo',
      accent: 'emerald',
    },
    {
      category: 'Carte Mère : ASUS ROG Crosshair X670E Hero & DDR5 EXPO',
      sensor: 'Ventilateurs AIO CPU / Châssis PWM',
      current: '920 RPM / 780 RPM',
      min: '640 RPM',
      max: '1 480 RPM',
      avg: '890 RPM',
    },
  ]);

  const handleResetMinMax = () => {
    setSensors((prev) =>
      prev.map((s) => ({
        ...s,
        min: s.current,
        max: s.current,
        avg: s.current,
      }))
    );
    onNotify('Compteurs Min / Max / Moyenne HWiNFO64 réinitialisés.');
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 select-none">
      {/* Top HWiNFO64 Toolbar */}
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="flex items-center gap-2.5">
          <AppBrandIcon appId="hwinfo" size="sm" />
          <div>
            <div className="text-xs font-bold">HWiNFO64 v8.14 — Diagnostic Matériel & Sondes</div>
            <div className="text-[11px] text-slate-500">
              Accès bas-niveau Noyau Linux 6.12 Zen + Télémétrie DirectX/Vulkan
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
            <button
              onClick={() => setActiveTab('summary')}
              className={`px-3 py-1 rounded-lg font-medium transition-colors ${
                activeTab === 'summary'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Résumé Système
            </button>
            <button
              onClick={() => setActiveTab('sensors')}
              className={`px-3 py-1 rounded-lg font-medium transition-colors ${
                activeTab === 'sensors'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Capteurs Temps Réel (Sensors)
            </button>
          </div>

          <button
            onClick={handleResetMinMax}
            title="Réinitialiser les valeurs Min/Max"
            className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Content */}
      {activeTab === 'summary' ? (
        <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* CPU Block */}
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-emerald-500" />
                <span className="text-xs font-bold">Processeur Central (CPU)</span>
              </div>
              <span className="text-[11px] font-mono text-emerald-500">Zen 4 · 5 nm TSMC</span>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Nom du processeur :</span>
                <span className="font-bold">AMD Ryzen 9 7950X3D</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Topologie :</span>
                <span className="font-mono">16 Cœurs / 32 Threads (2 CCDs)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Cache L3 3D V-Cache :</span>
                <span className="font-mono text-sky-500 font-semibold">128 Mo (96 Mo + 32 Mo)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Instructions :</span>
                <span className="font-mono">AVX-512, AVX2, FMA3, AES-NI, AMD-V</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Ordonnanceur OS :</span>
                <span className="font-mono text-emerald-500">Linux 6.12 3D-VCache Optimizer</span>
              </div>
            </div>
          </div>

          {/* GPU Block */}
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-500" />
                <span className="text-xs font-bold">Carte Graphique (GPU & Pont DX12)</span>
              </div>
              <span className="text-[11px] font-mono text-amber-500">PCIe 4.0 x16 @ x16</span>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Modèle GPU :</span>
                <span className="font-bold">NVIDIA GeForce RTX 4080 Super</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Architecture / Shaders :</span>
                <span className="font-mono">AD103 (Ada Lovelace) · 10 240 CUDA</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Mémoire VRAM :</span>
                <span className="font-mono text-sky-500 font-semibold">16 384 Mo GDDR6X (256-bit)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Pilote Universel Aether :</span>
                <span className="font-mono">NVIDIA 565.77 + Vulkan 1.3.280</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Compatibilité Windows :</span>
                <span className="font-mono text-emerald-500">DirectX 12 Ultimate (FL 12_2) + DLSS 3.7</span>
              </div>
            </div>
          </div>

          {/* Motherboard & RAM Block */}
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-sky-500" />
                <span className="text-xs font-bold">Carte Mère & Mémoire DDR5</span>
              </div>
              <span className="text-[11px] font-mono text-sky-500">Dual-Channel Actif</span>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Carte Mère :</span>
                <span className="font-bold">ASUS ROG Crosshair X670E Hero</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">BIOS UEFI :</span>
                <span className="font-mono">2403 (AGESA ComboAM5PI 1.2.0.2)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Capacité RAM :</span>
                <span className="font-mono text-emerald-500 font-semibold">64 Go (2x 32 Go DDR5-6000)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Timings Mémoire :</span>
                <span className="font-mono">CL30-38-38-96 · CR 1T (AMD EXPO I)</span>
              </div>
            </div>
          </div>

          {/* Operating System & Btrfs Block */}
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-500" />
                <span className="text-xs font-bold">Système d’Exploitation Hybride</span>
              </div>
              <span className="text-[11px] font-mono text-emerald-500">SecureBoot + TPM 2.0</span>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Système :</span>
                <span className="font-bold">AetherOS 24.11 Hybrid Pro (x86_64)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Noyau POSIX :</span>
                <span className="font-mono">Linux 6.12.4-aether-zen1 PREEMPT</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">API Win32 :</span>
                <span className="font-mono text-sky-500">Pont NT 10.0.26100 (Proton-GE 9.20)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Système de fichiers :</span>
                <span className="font-mono text-emerald-500">Btrfs CoW (zstd:3 + TRIM NVMe)</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-950/60 text-[11px] text-slate-500 font-semibold">
                  <th className="py-2 px-3">Composant / Sonde Matérielle</th>
                  <th className="py-2 px-3 text-right">Actuel</th>
                  <th className="py-2 px-3 text-right">Minimum</th>
                  <th className="py-2 px-3 text-right">Maximum</th>
                  <th className="py-2 px-3 text-right">Moyenne</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/70">
                {sensors.map((row, i) => (
                  <tr key={i} className="hover:bg-emerald-500/5 transition-colors">
                    <td className="py-2 px-3">
                      <div className="text-[10px] text-slate-400">{row.category}</div>
                      <div className="font-semibold text-slate-800 dark:text-slate-100">
                        {row.sensor}
                      </div>
                    </td>
                    <td className="py-2 px-3 text-right font-mono font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                      {row.current}
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-500">
                      {row.min}
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums text-amber-600 dark:text-amber-400">
                      {row.max}
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums text-sky-600 dark:text-sky-400">
                      {row.avg}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
