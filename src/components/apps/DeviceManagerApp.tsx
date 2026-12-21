import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Cpu,
  Monitor,
  Wifi,
  Volume2,
  HardDrive,
  Usb,
  Gamepad2,
  ShieldCheck,
  RefreshCw,
  Download,
  Power,
  CheckCircle2,
  AlertTriangle,
  Search,
} from 'lucide-react';
import { loadPersistedState, savePersistedState } from '../../utils/osStorage';

interface DeviceManagerAppProps {
  onNotify: (msg: string) => void;
}

interface HardwareDevice {
  id: string;
  category: string;
  name: string;
  vendor: string;
  hardwareId: string;
  driverModule: string;
  driverVersion: string;
  bus: string;
  irq: string;
  powerDraw: string;
  enabled: boolean;
  upToDate: boolean;
}

const INITIAL_DEVICES: HardwareDevice[] = [
  {
    id: 'gpu-1',
    category: 'Cartes graphiques',
    name: 'NVIDIA GeForce RTX 4080 SUPER (16 Go GDDR6X)',
    vendor: 'NVIDIA Corporation',
    hardwareId: 'PCI\\VEN_10DE&DEV_2702&SUBSYS_408010DE',
    driverModule: 'nvidia-open-dkms + vulkan-icd-loader',
    driverVersion: '565.77-aether1',
    bus: 'PCIe 4.0 x16 (Bus 01:00.0)',
    irq: 'IRQ 94 (MSI-X)',
    powerDraw: '18 W (Repos) / 320 W Max',
    enabled: true,
    upToDate: true,
  },
  {
    id: 'gpu-2',
    category: 'Cartes graphiques',
    name: 'AMD Radeon Graphics (iGPU Ryzen RDNA2)',
    vendor: 'Advanced Micro Devices, Inc.',
    hardwareId: 'PCI\\VEN_1002&DEV_164E',
    driverModule: 'amdgpu + mesa-vulkan-radv',
    driverVersion: '24.3.1-aether',
    bus: 'PCIe 4.0 x16 (Bus 0D:00.0)',
    irq: 'IRQ 72 (MSI)',
    powerDraw: '4 W',
    enabled: true,
    upToDate: true,
  },
  {
    id: 'cpu-1',
    category: 'Processeurs',
    name: 'AMD Ryzen 7 7800X3D 8-Core / 16-Thread (3D V-Cache)',
    vendor: 'AMD (AuthenticAMD)',
    hardwareId: 'ACPI\\AuthenticAMD_-_AMD64_Family_25',
    driverModule: 'amd_pstate_epp (schedutil-fsync)',
    driverVersion: 'Linux 6.12.4-fsync',
    bus: 'Socket AM5 · Infinity Fabric',
    irq: 'APIC Local Timer',
    powerDraw: '24 W (Repos) / 86 W Charge',
    enabled: true,
    upToDate: true,
  },
  {
    id: 'net-1',
    category: 'Cartes réseau & Wi-Fi',
    name: 'Intel Wi-Fi 7 BE200 320MHz (Tri-Bande 6 GHz)',
    vendor: 'Intel Corporation',
    hardwareId: 'PCI\\VEN_8086&DEV_272B',
    driverModule: 'iwlwifi + iwlwifi-firmware',
    driverVersion: '2026.11-aether',
    bus: 'M.2 PCIe x1 (Bus 04:00.0)',
    irq: 'IRQ 108 (MSI-X)',
    powerDraw: '1.8 W',
    enabled: true,
    upToDate: true,
  },
  {
    id: 'net-2',
    category: 'Cartes réseau & Wi-Fi',
    name: 'Realtek PCIe 2.5GbE Family Controller',
    vendor: 'Realtek Semiconductor',
    hardwareId: 'PCI\\VEN_10EC&DEV_8125',
    driverModule: 'r8169 (NAPI Low-Latency)',
    driverVersion: '6.12-native',
    bus: 'PCIe 2.0 x1 (Bus 05:00.0)',
    irq: 'IRQ 83',
    powerDraw: '0.9 W',
    enabled: true,
    upToDate: true,
  },
  {
    id: 'aud-1',
    category: 'Contrôleurs audio & PipeWire',
    name: 'Realtek ALC1220 HD Audio (Sortie Optique + Jack 24-bit)',
    vendor: 'Realtek / PipeWire',
    hardwareId: 'HDAUDIO\\FUNC_01&VEN_10EC&DEV_1220',
    driverModule: 'snd_hda_intel + pipewire-alsa',
    driverVersion: '1.2.7-aether',
    bus: 'HD Audio Bus 00:1F.3',
    irq: 'IRQ 64',
    powerDraw: '0.6 W',
    enabled: true,
    upToDate: true,
  },
  {
    id: 'aud-2',
    category: 'Contrôleurs audio & PipeWire',
    name: 'NVIDIA High Definition Audio (HDMI 2.1 / DisplayPort)',
    vendor: 'NVIDIA Corporation',
    hardwareId: 'HDAUDIO\\FUNC_01&VEN_10DE&DEV_00A7',
    driverModule: 'snd_hda_codec_hdmi',
    driverVersion: '565.77-aether1',
    bus: 'PCIe Audio 01:00.1',
    irq: 'IRQ 95',
    powerDraw: '0.3 W',
    enabled: true,
    upToDate: true,
  },
  {
    id: 'disk-1',
    category: 'Lecteurs de disque & Stockage',
    name: 'Samsung SSD 990 PRO 2TB (NVMe PCIe 4.0 x4 — Btrfs)',
    vendor: 'Samsung Electronics',
    hardwareId: 'PCI\\VEN_144D&DEV_A80C',
    driverModule: 'nvme (I/O Scheduler: none)',
    driverVersion: '4B2QJXD7 Firmware',
    bus: 'M.2 NVMe Gen4 x4',
    irq: 'IRQ 42 (16 Queues)',
    powerDraw: '2.1 W',
    enabled: true,
    upToDate: true,
  },
  {
    id: 'disk-2',
    category: 'Lecteurs de disque & Stockage',
    name: 'WD Black SN850X 2TB (Bibliothèque Jeux .exe & Xbox)',
    vendor: 'Western Digital',
    hardwareId: 'PCI\\VEN_15B7&DEV_5030',
    driverModule: 'nvme + ntfs3 / btrfs',
    driverVersion: '624361WD Firmware',
    bus: 'M.2 NVMe Gen4 x4',
    irq: 'IRQ 48',
    powerDraw: '1.9 W',
    enabled: true,
    upToDate: true,
  },
  {
    id: 'usb-1',
    category: 'Contrôleurs USB 4 & Bluetooth',
    name: 'Contrôleur hôte AMD USB4 / USB 3.2 Gen 2x2 (20 Gbps)',
    vendor: 'AMD Chipset X670E',
    hardwareId: 'PCI\\VEN_1022&DEV_15B6',
    driverModule: 'xhci_hcd + thunderbolt',
    driverVersion: '6.12.4-native',
    bus: 'PCIe USB4 Tunnel',
    irq: 'IRQ 51',
    powerDraw: '2.4 W',
    enabled: true,
    upToDate: true,
  },
  {
    id: 'usb-2',
    category: 'Contrôleurs USB 4 & Bluetooth',
    name: 'Adaptateur Intel Bluetooth 5.4 (BlueZ + LDAC Audio)',
    vendor: 'Intel Corporation',
    hardwareId: 'USB\\VID_8087&PID_0036',
    driverModule: 'btusb + bluez 5.79',
    driverVersion: '23.80.0-fw',
    bus: 'USB Bus 001 Port 04',
    irq: 'USB Interrupt',
    powerDraw: '0.4 W',
    enabled: true,
    upToDate: true,
  },
  {
    id: 'hid-1',
    category: 'Manettes & Périphériques HID',
    name: 'Xbox Wireless Controller (XOne / Series X|S — XInput)',
    vendor: 'Microsoft Corporation',
    hardwareId: 'USB\\VID_045E&PID_0B13',
    driverModule: 'xpadneo-dkms (AetherOS Patched)',
    driverVersion: '0.9.6-aether',
    bus: 'Bluetooth LE / USB-C',
    irq: 'HID Polling 250Hz',
    powerDraw: 'Batterie 78%',
    enabled: true,
    upToDate: true,
  },
  {
    id: 'mon-1',
    category: 'Moniteurs & Affichage',
    name: 'Moniteur OLED QHD 27" 165 Hz HDR10 (FreeSync / G-Sync)',
    vendor: 'DisplayPort EDID Native',
    hardwareId: 'DISPLAY\\OLED27QHD_DP14',
    driverModule: 'drm_kms_helper (Wayland VRR)',
    driverVersion: 'EDID v1.4',
    bus: 'DisplayPort 1.4 DSC',
    irq: 'VBlank Sync',
    powerDraw: '32 W',
    enabled: true,
    upToDate: true,
  },
];

export const DeviceManagerApp: React.FC<DeviceManagerAppProps> = ({ onNotify }) => {
  const [devices, setDevices] = useState<HardwareDevice[]>(() =>
    loadPersistedState('devices', INITIAL_DEVICES)
  );
  const [selectedId, setSelectedId] = useState<string>('gpu-1');
  const [search, setSearch] = useState<string>('');
  const [expandedCats, setExpandedCats] = useState<Record<string, boolean>>({
    'Cartes graphiques': true,
    Processeurs: true,
    'Cartes réseau & Wi-Fi': true,
    'Contrôleurs audio & PipeWire': true,
    'Lecteurs de disque & Stockage': true,
    'Contrôleurs USB 4 & Bluetooth': true,
    'Manettes & Périphériques HID': true,
    'Moniteurs & Affichage': true,
  });
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const categories = Array.from(new Set(devices.map((d) => d.category)));
  const selectedDevice = devices.find((d) => d.id === selectedId) || devices[0];

  const getCategoryIcon = (cat: string) => {
    if (cat.includes('graphique') || cat.includes('Moniteur')) return <Monitor className="w-3.5 h-3.5 text-cyan-400" />;
    if (cat.includes('Processeur')) return <Cpu className="w-3.5 h-3.5 text-amber-400" />;
    if (cat.includes('réseau')) return <Wifi className="w-3.5 h-3.5 text-emerald-400" />;
    if (cat.includes('audio')) return <Volume2 className="w-3.5 h-3.5 text-fuchsia-400" />;
    if (cat.includes('disque')) return <HardDrive className="w-3.5 h-3.5 text-sky-400" />;
    if (cat.includes('USB')) return <Usb className="w-3.5 h-3.5 text-indigo-400" />;
    return <Gamepad2 className="w-3.5 h-3.5 text-emerald-400" />;
  };

  const handleScanHardware = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      onNotify(`Scan udevadm & lspci terminé : ${devices.length} périphériques détectés, 0 conflit matériel.`);
    }, 800);
  };

  const handleUpdateDriver = (dev: HardwareDevice) => {
    setUpdatingId(dev.id);
    setTimeout(() => {
      setUpdatingId(null);
      setDevices((prev) => {
        const next = prev.map((d) =>
          d.id === dev.id ? { ...d, upToDate: true, driverVersion: `${d.driverVersion.split(' ')[0]} (Vérifié)` } : d
        );
        savePersistedState('devices', next);
        return next;
      });
      onNotify(`Pilote optimal confirmé pour ${dev.name} via AetherOS DKMS.`);
    }, 850);
  };

  const handleToggleDevice = (dev: HardwareDevice) => {
    if (dev.id === 'cpu-1' || dev.id === 'disk-1') {
      onNotify('Ce périphérique système critique ne peut pas être désactivé à chaud.');
      return;
    }
    const next = !dev.enabled;
    setDevices((prev) => {
      const updated = prev.map((d) => (d.id === dev.id ? { ...d, enabled: next } : d));
      savePersistedState('devices', updated);
      return updated;
    });
    onNotify(`${dev.name} ${next ? 'réactivé' : 'désactivé'} via noyau udev.`);
  };

  return (
    <div className="flex flex-col h-full text-slate-900 dark:text-slate-100">
      {/* Top Toolbar (devmgmt.msc + AetherOS Hardware Manager) */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-200/60 dark:border-cyan-400/20 bg-white/35 dark:bg-[#050c1d]/45">
        <div className="flex items-center gap-2 text-xs">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span className="font-bold font-display">Gestionnaire de Périphériques (PCIe · USB · DKMS)</span>
          <span className="hidden md:inline font-mono text-[11px] text-emerald-400">
            · {devices.filter((d) => d.enabled).length}/{devices.length} actifs · 0 conflit
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un composant..."
              className="pl-7 pr-2.5 py-1 text-xs rounded-sm bg-white/50 dark:bg-[#081226]/65 border border-slate-300/60 dark:border-cyan-400/25 focus:border-cyan-400 focus:outline-none w-44"
            />
          </div>
          <button
            onClick={handleScanHardware}
            disabled={isScanning}
            className="px-3 py-1 rounded-sm bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
            <span>{isScanning ? 'Scan PCI/USB...' : 'Rechercher modifications'}</span>
          </button>
        </div>
      </div>

      {/* Main Split View: Hardware Tree + Device Inspector */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Expandable Device Tree */}
        <aside className="w-80 shrink-0 border-r border-slate-200/60 dark:border-cyan-400/20 overflow-y-auto p-3 space-y-1.5">
          <div className="px-2 py-1 text-[11px] font-mono font-bold text-cyan-600 dark:text-cyan-300">
            AETHER-WORKSTATION (UEFI x86_64)
          </div>

          {categories.map((cat) => {
            const catDevices = devices.filter(
              (d) =>
                d.category === cat &&
                (!search.trim() ||
                  d.name.toLowerCase().includes(search.toLowerCase()) ||
                  d.driverModule.toLowerCase().includes(search.toLowerCase()))
            );
            if (catDevices.length === 0) return null;
            const expanded = expandedCats[cat] ?? true;

            return (
              <div key={cat} className="space-y-0.5">
                <button
                  onClick={() => setExpandedCats((prev) => ({ ...prev, [cat]: !expanded }))}
                  className="w-full flex items-center gap-1.5 px-2 py-1.5 rounded-sm text-xs font-bold hover:bg-white/40 dark:hover:bg-cyan-400/10 text-left"
                >
                  {expanded ? <ChevronDown className="w-3.5 h-3.5 text-slate-400" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-400" />}
                  {getCategoryIcon(cat)}
                  <span className="truncate">{cat}</span>
                </button>

                {expanded && (
                  <div className="pl-5 space-y-0.5">
                    {catDevices.map((dev) => (
                      <button
                        key={dev.id}
                        onClick={() => setSelectedId(dev.id)}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-sm text-[11px] text-left transition-colors ${
                          selectedDevice.id === dev.id
                            ? 'bg-cyan-500/20 text-slate-950 dark:text-cyan-100 font-bold border-l-2 border-cyan-400'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-white/30 dark:hover:bg-cyan-400/10'
                        }`}
                      >
                        <span className="truncate">{dev.name}</span>
                        {dev.enabled ? (
                          <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                        ) : (
                          <AlertTriangle className="w-3 h-3 text-amber-400 shrink-0" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </aside>

        {/* Right Detailed Hardware Properties Panel */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <div className="p-4 rounded-md border border-cyan-400/30 bg-white/40 dark:bg-[#070f22]/50 flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-600 dark:text-cyan-300">
                {selectedDevice.category}
              </div>
              <h3 className="text-base font-bold font-display text-slate-900 dark:text-white">
                {selectedDevice.name}
              </h3>
              <div className="flex items-center gap-2 text-xs">
                {selectedDevice.enabled ? (
                  <span className="text-emerald-400 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Ce périphérique fonctionne correctement.
                  </span>
                ) : (
                  <span className="text-amber-400 font-semibold flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Périphérique désactivé par l’utilisateur.
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleUpdateDriver(selectedDevice)}
                disabled={updatingId === selectedDevice.id}
                className="px-3 py-1.5 rounded-sm bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{updatingId === selectedDevice.id ? 'Recherche DKMS...' : 'Mettre à jour le pilote'}</span>
              </button>
              <button
                onClick={() => handleToggleDevice(selectedDevice)}
                className="px-3 py-1.5 rounded-sm bg-white/50 dark:bg-[#081226]/70 border border-slate-300/60 dark:border-cyan-400/30 hover:border-cyan-400 text-xs font-semibold flex items-center gap-1.5"
              >
                <Power className="w-3.5 h-3.5" />
                <span>{selectedDevice.enabled ? 'Désactiver' : 'Réactiver'}</span>
              </button>
            </div>
          </div>

          {/* Hardware Technical Specifications */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            {[
              { k: 'Fabricant', v: selectedDevice.vendor },
              { k: 'Identifiant Matériel (PCI / USB)', v: selectedDevice.hardwareId },
              { k: 'Module Pilote Noyau / DKMS', v: selectedDevice.driverModule },
              { k: 'Version du Pilote', v: selectedDevice.driverVersion },
              { k: 'Emplacement Bus Matériel', v: selectedDevice.bus },
              { k: 'Interruption (IRQ) & Consommation', v: `${selectedDevice.irq} · ${selectedDevice.powerDraw}` },
            ].map((item) => (
              <div
                key={item.k}
                className="p-3 rounded-sm border border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45"
              >
                <div className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-cyan-300/75">
                  {item.k}
                </div>
                <div className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5 break-all">
                  {item.v}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
