import React, { useState } from 'react';
import {
  RotateCw,
  ShieldCheck,
  HardDrive,
  Zap,
  CheckCircle2,
  Thermometer,
} from 'lucide-react';
import { AppBrandIcon } from '../BrandIcons';

interface SmartAttribute {
  id: string;
  name: string;
  current: number;
  worst: number;
  threshold: number;
  rawValues: string;
  status: 'ok' | 'warn';
}

interface DiskInfoProfile {
  id: string;
  letter: string;
  mountPath: string;
  model: string;
  capacity: string;
  healthPercent: number;
  healthLabel: string;
  tempC: number;
  firmware: string;
  serial: string;
  interfaceType: string;
  transferMode: string;
  features: string;
  hostReads: string;
  hostWrites: string;
  powerOnCount: string;
  powerOnHours: string;
  rotationRate: string;
  attributes: SmartAttribute[];
}

const DISKS: DiskInfoProfile[] = [
  {
    id: 'nvme-0',
    letter: 'C:',
    mountPath: '/home/cedric (Btrfs @home + @root)',
    model: 'Samsung SSD 990 PRO 2000,3 Go NVMe',
    capacity: '2000,3 Go',
    healthPercent: 99,
    healthLabel: 'CORRECT (99 %)',
    tempC: 34,
    firmware: '4B2QJXD7',
    serial: 'S73WNJ0X918421',
    interfaceType: 'NVM Express 1.4',
    transferMode: 'PCIe 4.0 x4 | PCIe 4.0 x4',
    features: 'S.M.A.R.T., TRIM, VolatileWriteCache, Btrfs-zstd',
    hostReads: '14 820 Go',
    hostWrites: '11 340 Go',
    powerOnCount: '412 fois',
    powerOnHours: '1 842 heures',
    rotationRate: '---- (SSD NVMe M.2)',
    attributes: [
      { id: '01', name: 'Avertissement critique (Critical Warning)', current: 100, worst: 100, threshold: 0, rawValues: '000000000000', status: 'ok' },
      { id: '02', name: 'Température composite (Composite Temperature)', current: 66, worst: 52, threshold: 15, rawValues: '000000000133 (34 °C)', status: 'ok' },
      { id: '03', name: 'Réserve disponible (Available Spare)', current: 100, worst: 100, threshold: 10, rawValues: '000000000064 (100 %)', status: 'ok' },
      { id: '05', name: 'Durée de vie utilisée (Percentage Used)', current: 99, worst: 99, threshold: 0, rawValues: '000000000001 (1 %)', status: 'ok' },
      { id: '06', name: 'Unités de données lues (Data Units Read)', current: 100, worst: 100, threshold: 0, rawValues: '000001CD84F0', status: 'ok' },
      { id: '07', name: 'Unités de données écrites (Data Units Written)', current: 100, worst: 100, threshold: 0, rawValues: '000001631A20', status: 'ok' },
      { id: '0C', name: 'Cycles de mise sous tension (Power Cycles)', current: 100, worst: 100, threshold: 0, rawValues: '00000000019C (412)', status: 'ok' },
      { id: '09', name: 'Heures sous tension (Power On Hours)', current: 100, worst: 100, threshold: 0, rawValues: '000000000732 (1842 h)', status: 'ok' },
      { id: '0E', name: 'Erreurs d’intégrité des données (Media Errors)', current: 100, worst: 100, threshold: 0, rawValues: '000000000000 (0)', status: 'ok' },
    ],
  },
  {
    id: 'nvme-1',
    letter: 'D:',
    mountPath: '/home/cedric/WinApps (C:\\Program Files)',
    model: 'Crucial T700 1000,2 Go PCIe Gen5 NVMe',
    capacity: '1000,2 Go',
    healthPercent: 100,
    healthLabel: 'CORRECT (100 %)',
    tempC: 37,
    firmware: 'PACR5101',
    serial: 'CT1000T700SSD3_9941',
    interfaceType: 'NVM Express 2.0',
    transferMode: 'PCIe 5.0 x4 | PCIe 5.0 x4',
    features: 'S.M.A.R.T., TRIM, DirectStorage DX12, Btrfs-CoW',
    hostReads: '6 120 Go',
    hostWrites: '3 490 Go',
    powerOnCount: '198 fois',
    powerOnHours: '810 heures',
    rotationRate: '---- (SSD Gen5 NVMe)',
    attributes: [
      { id: '01', name: 'Avertissement critique (Critical Warning)', current: 100, worst: 100, threshold: 0, rawValues: '000000000000', status: 'ok' },
      { id: '02', name: 'Température composite (Composite Temperature)', current: 63, worst: 49, threshold: 15, rawValues: '000000000136 (37 °C)', status: 'ok' },
      { id: '03', name: 'Réserve disponible (Available Spare)', current: 100, worst: 100, threshold: 10, rawValues: '000000000064 (100 %)', status: 'ok' },
      { id: '05', name: 'Durée de vie utilisée (Percentage Used)', current: 100, worst: 100, threshold: 0, rawValues: '000000000000 (0 %)', status: 'ok' },
      { id: '0E', name: 'Erreurs d’intégrité des données (Media Errors)', current: 100, worst: 100, threshold: 0, rawValues: '000000000000 (0)', status: 'ok' },
    ],
  },
  {
    id: 'sata-2',
    letter: 'E:',
    mountPath: '/mnt/archives (Stockage Médias & Backups)',
    model: 'WD Red Plus WD40EFPX 4000,7 Go SATA',
    capacity: '4000,7 Go',
    healthPercent: 100,
    healthLabel: 'CORRECT (100 %)',
    tempC: 31,
    firmware: '81.00A81',
    serial: 'WD-WX42DA198422',
    interfaceType: 'Serial ATA',
    transferMode: 'SATA/600 | SATA/600',
    features: 'S.M.A.R.T., NCQ, CMR Recording, Btrfs-Snapshots',
    hostReads: '28 400 Go',
    hostWrites: '19 110 Go',
    powerOnCount: '620 fois',
    powerOnHours: '4 120 heures',
    rotationRate: '5400 RPM (CMR)',
    attributes: [
      { id: '01', name: 'Taux d’erreurs de lecture (Read Error Rate)', current: 200, worst: 200, threshold: 51, rawValues: '000000000000', status: 'ok' },
      { id: '03', name: 'Temps de mise en rotation (Spin-Up Time)', current: 178, worst: 175, threshold: 21, rawValues: '000000000FFA', status: 'ok' },
      { id: '05', name: 'Nombre de secteurs réalloués (Reallocated Sectors)', current: 200, worst: 200, threshold: 140, rawValues: '000000000000 (0)', status: 'ok' },
      { id: 'C5', name: 'Secteurs instables en attente (Current Pending)', current: 200, worst: 200, threshold: 0, rawValues: '000000000000 (0)', status: 'ok' },
      { id: 'C6', name: 'Erreurs incorrigibles (Uncorrectable Sector Count)', current: 100, worst: 253, threshold: 0, rawValues: '000000000000 (0)', status: 'ok' },
    ],
  },
];

interface CrystalDiskInfoAppProps {
  onNotify: (msg: string) => void;
}

export const CrystalDiskInfoApp: React.FC<CrystalDiskInfoAppProps> = ({ onNotify }) => {
  const [selectedDiskId, setSelectedDiskId] = useState<string>('nvme-0');
  const [refreshCount, setRefreshCount] = useState<number>(0);

  const disk = DISKS.find((d) => d.id === selectedDiskId) || DISKS[0];

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 select-none">
      {/* Top Drive Selector Bar */}
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="flex items-center gap-2 overflow-x-auto">
          <AppBrandIcon appId="crystaldisk" size="sm" />
          <span className="text-xs font-bold mr-2 whitespace-nowrap">CrystalDiskInfo 9.5 Aether</span>
          {DISKS.map((d) => (
            <button
              key={d.id}
              onClick={() => setSelectedDiskId(d.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors flex items-center gap-2 whitespace-nowrap ${
                selectedDiskId === d.id
                  ? 'bg-sky-600 text-white border-sky-500 shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              <HardDrive className="w-3.5 h-3.5" />
              <span className="font-bold">{d.letter}</span>
              <span>{d.healthPercent}%</span>
              <span>{d.tempC} °C</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => {
              setRefreshCount((c) => c + 1);
              onNotify(`S.M.A.R.T. actualisé pour ${disk.model} : État ${disk.healthLabel}`);
            }}
            className="px-3 py-1.5 rounded-xl bg-slate-200/80 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-xs font-medium flex items-center gap-1.5 transition-colors"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>Actualiser S.M.A.R.T.</span>
          </button>
        </div>
      </div>

      {/* CrystalDiskInfo Signature Upper Dashboard */}
      <div className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 border-b border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/50">
        {/* Left Health & Temperature Gauges */}
        <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-sky-600 to-blue-700 text-white shadow-md flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs opacity-90">
              <span>État de santé</span>
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div className="text-xl font-extrabold tracking-tight my-1 font-display">
              {disk.healthLabel}
            </div>
            <div className="text-[11px] text-sky-100">
              0 secteur défectueux · Btrfs Scrub OK
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-md flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs opacity-90">
              <span>Température Sonde</span>
              <Thermometer className="w-4 h-4" />
            </div>
            <div className="text-2xl font-extrabold font-mono tabular-nums my-1">
              {disk.tempC} °C
            </div>
            <div className="text-[11px] text-emerald-100">
              Seuil critique : 70 °C (Dissipateur actif)
            </div>
          </div>
        </div>

        {/* Right Hardware & Telemetry Specs */}
        <div className="lg:col-span-8 flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {disk.model}
              </h2>
              <p className="text-xs text-sky-600 dark:text-sky-400 font-mono">
                Point de montage unifié : {disk.letter} &harr; {disk.mountPath}
              </p>
            </div>
            <span className="text-sm font-bold font-mono text-slate-500">{disk.capacity}</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
              <div className="text-[10px] text-slate-400">Firmware</div>
              <div className="font-mono font-semibold mt-0.5">{disk.firmware}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
              <div className="text-[10px] text-slate-400">Interface / Mode</div>
              <div className="font-mono font-semibold mt-0.5 truncate" title={disk.transferMode}>
                {disk.transferMode}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
              <div className="text-[10px] text-slate-400">Total Lectures Hôte</div>
              <div className="font-mono font-semibold text-sky-500 mt-0.5">{disk.hostReads}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
              <div className="text-[10px] text-slate-400">Total Écritures Hôte</div>
              <div className="font-mono font-semibold text-emerald-500 mt-0.5">{disk.hostWrites}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
              <div className="text-[10px] text-slate-400">Numéro de série</div>
              <div className="font-mono font-semibold mt-0.5 truncate">{disk.serial}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
              <div className="text-[10px] text-slate-400">Allumages / Heures</div>
              <div className="font-mono font-semibold mt-0.5">
                {disk.powerOnCount} · {disk.powerOnHours}
              </div>
            </div>
            <div className="col-span-2 p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
              <div className="text-[10px] text-slate-400">Fonctionnalités Matérielles Actives</div>
              <div className="font-mono font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5 truncate">
                {disk.features}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* S.M.A.R.T. Hexadecimal Attributes Table */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-950/60 text-[11px] text-slate-500 font-semibold">
                <th className="py-2 px-3">État</th>
                <th className="py-2 px-3">ID</th>
                <th className="py-2 px-3">Nom de l’attribut S.M.A.R.T.</th>
                <th className="py-2 px-3 text-right">Actuel</th>
                <th className="py-2 px-3 text-right">Pire</th>
                <th className="py-2 px-3 text-right">Seuil</th>
                <th className="py-2 px-3 text-right">Valeurs Brutes (Hex / Déc)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/70 font-mono">
              {disk.attributes.map((attr) => (
                <tr
                  key={`${attr.id}-${refreshCount}`}
                  className="hover:bg-sky-500/5 transition-colors"
                >
                  <td className="py-2 px-3">
                    <span className="inline-flex items-center gap-1 text-sky-500">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </span>
                  </td>
                  <td className="py-2 px-3 font-bold text-slate-500">{attr.id}</td>
                  <td className="py-2 px-3 font-sans font-medium text-slate-800 dark:text-slate-200">
                    {attr.name}
                  </td>
                  <td className="py-2 px-3 text-right tabular-nums">{attr.current}</td>
                  <td className="py-2 px-3 text-right tabular-nums text-slate-500">{attr.worst}</td>
                  <td className="py-2 px-3 text-right tabular-nums text-slate-400">{attr.threshold}</td>
                  <td className="py-2 px-3 text-right tabular-nums text-sky-600 dark:text-sky-400">
                    {attr.rawValues}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
