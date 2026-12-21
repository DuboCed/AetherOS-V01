import React, { useState } from 'react';
import {
  Package,
  Check,
  Download,
  Search,
  Terminal,
  Sparkles,
  PlusCircle,
  Play,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import { AppCategory, HybridPackage, PackageFormat } from '../../types/os';
import { PackageBrandIcon } from '../BrandIcons';

interface PackageStoreAppProps {
  packages: HybridPackage[];
  onToggleInstall: (id: string) => void;
  onLaunchPackage: (pkg: HybridPackage) => void;
  onInstallCustomFile?: (fileName: string, format: PackageFormat) => void;
}

export const PackageStoreApp: React.FC<PackageStoreAppProps> = ({
  packages,
  onToggleInstall,
  onLaunchPackage,
  onInstallCustomFile,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('Tous');
  const [selectedEcosystem, setSelectedEcosystem] = useState<string>('Tous');
  const [search, setSearch] = useState<string>('');
  const [showCustomInstaller, setShowCustomInstaller] = useState<boolean>(false);
  const [customFileInput, setCustomFileInput] = useState<string>('');
  const [installingId, setInstallingId] = useState<string | null>(null);

  const categories: ('Tous' | AppCategory)[] = [
    'Tous',
    'Jeux & DirectX 12',
    'Création & Studio',
    'Développement & IA',
    'Bureautique & Web',
    'Utilitaires & Sécurité',
  ];

  const ecosystems: ('Tous' | PackageFormat)[] = [
    'Tous',
    'Win32 Installer (.exe / .msi)',
    'Microsoft Store (MSIX / Winget)',
    'Linux Native (APT / .deb / .rpm)',
    'Flatpak / AppImage Sandbox',
  ];

  const filtered = packages.filter((pkg) => {
    const matchCat = selectedCategory === 'Tous' || pkg.category === selectedCategory;
    const matchEco = selectedEcosystem === 'Tous' || pkg.ecosystem === selectedEcosystem;
    const matchSearch =
      !search.trim() ||
      pkg.name.toLowerCase().includes(search.toLowerCase()) ||
      pkg.publisher.toLowerCase().includes(search.toLowerCase()) ||
      pkg.description.toLowerCase().includes(search.toLowerCase()) ||
      pkg.cliName.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchEco && matchSearch;
  });

  const installedCount = packages.filter((p) => p.installed).length;

  const detectFormatFromExtension = (filename: string): PackageFormat => {
    const lower = filename.toLowerCase();
    if (lower.endsWith('.msix') || lower.endsWith('.appx')) {
      return 'Microsoft Store (MSIX / Winget)';
    }
    if (lower.endsWith('.deb') || lower.endsWith('.rpm') || lower.endsWith('.elf')) {
      return 'Linux Native (APT / .deb / .rpm)';
    }
    if (lower.endsWith('.flatpak') || lower.endsWith('.appimage')) {
      return 'Flatpak / AppImage Sandbox';
    }
    return 'Win32 Installer (.exe / .msi)';
  };

  const handleCustomInstallSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customFileInput.trim()) return;
    const fmt = detectFormatFromExtension(customFileInput.trim());
    if (onInstallCustomFile) {
      onInstallCustomFile(customFileInput.trim(), fmt);
    }
    setCustomFileInput('');
    setShowCustomInstaller(false);
  };

  const handleTriggeredInstall = (id: string) => {
    setInstallingId(id);
    setTimeout(() => {
      onToggleInstall(id);
      setInstallingId(null);
    }, 350);
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
      {/* Store Hero Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/95 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-sky-600 dark:text-sky-400 font-semibold">
              <span>Aether Store Universel</span>
              <span aria-hidden="true">·</span>
              <span>Catalogue Microsoft Store + Dépôts Linux</span>
            </div>
            <h2 className="text-base sm:text-lg font-bold font-display text-slate-900 dark:text-white">
              Tout ce qui s’installe sur Windows ou Linux s’installe ici en 1 clic
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums mr-2">
              <span>{installedCount} installés</span>
              <span aria-hidden="true">·</span>
              <span>9 formats supportés</span>
            </div>
            <button
              onClick={() => setShowCustomInstaller((v) => !v)}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 shadow-xs"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Installer un fichier (.exe, .msi, .deb, .flatpak...)</span>
            </button>
          </div>
        </div>

        {/* Universal Custom Binary / Package Sideloader Drawer */}
        {showCustomInstaller && (
          <form
            onSubmit={handleCustomInstallSubmit}
            className="p-3.5 rounded-xl border border-sky-500/40 bg-sky-500/10 space-y-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-slate-900 dark:text-white">
                Installateur Universel Aether-Bridge (Windows & Linux)
              </span>
              <span className="text-slate-500 dark:text-slate-300 font-mono text-[11px]">
                Formats pris en charge : .exe · .msi · .msix · .deb · .rpm · .flatpak · .AppImage
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={customFileInput}
                onChange={(e) => setCustomFileInput(e.target.value)}
                placeholder="Ex: Cyberpunk2077_Setup.exe, ChromeSetup.msi, discord.deb, krita.AppImage..."
                className="flex-1 min-w-[240px] px-3 py-1.5 text-xs rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-sky-500"
                autoFocus
              />
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors whitespace-nowrap"
              >
                Installer & Intégrer au Système
              </button>
              <button
                type="button"
                onClick={() => setShowCustomInstaller(false)}
                className="px-2.5 py-1.5 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              >
                Fermer
              </button>
            </div>
          </form>
        )}

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-xl overflow-x-auto">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  selectedCategory === cat
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedEcosystem}
              onChange={(e) => setSelectedEcosystem(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 focus:outline-none"
            >
              {ecosystems.map((eco) => (
                <option key={eco} value={eco}>
                  Format : {eco}
                </option>
              ))}
            </select>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher (Adobe, Steam, Docker...)"
                className="pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:border-sky-500 w-52"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Store Content Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* Universal Compatibility Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
          <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60">
            <div className="font-bold text-amber-600 dark:text-amber-400">Windows Win32 (.exe / .msi)</div>
            <div className="text-[11px] text-slate-500 mt-0.5">Exécution directe via Proton-GE & DXVK Vulkan</div>
          </div>
          <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60">
            <div className="font-bold text-sky-600 dark:text-sky-400">Microsoft Store & Winget</div>
            <div className="text-[11px] text-slate-500 mt-0.5">Catalogue MSIX & Winget intégré sans compte cloud</div>
          </div>
          <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60">
            <div className="font-bold text-emerald-600 dark:text-emerald-400">Linux Natif (APT / Pacman / RPM)</div>
            <div className="text-[11px] text-slate-500 mt-0.5">Binaires ELF 64-bit ultra-rapides sur Wayland</div>
          </div>
          <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60">
            <div className="font-bold text-violet-600 dark:text-violet-400">Flatpak & AppImage</div>
            <div className="text-[11px] text-slate-500 mt-0.5">Applications isolées en bac à sable sécurisé</div>
          </div>
        </div>

        {/* App Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filtered.map((pkg) => {
            const isWin =
              pkg.ecosystem.includes('Win32') || pkg.ecosystem.includes('Microsoft Store');
            const isBusy = installingId === pkg.id;

            return (
              <div
                key={pkg.id}
                className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/70 flex flex-col justify-between gap-3 hover:border-sky-500/50 transition-all shadow-2xs"
              >
                <div className="space-y-1.5">
                  {/* Unboxed clean metadata line */}
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    <span
                      className={
                        isWin
                          ? 'text-amber-600 dark:text-amber-400 font-semibold'
                          : 'text-emerald-600 dark:text-emerald-400 font-semibold'
                      }
                    >
                      {pkg.ecosystem}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{pkg.rating}</span>
                    <span aria-hidden="true">·</span>
                    <span>{pkg.downloads} téléchargements</span>
                    <span aria-hidden="true">·</span>
                    <span>{pkg.size}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <PackageBrandIcon pkgId={pkg.id} size="md" />
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {pkg.name}
                      </h3>
                      <div className="text-[11px] text-slate-500 truncate">{pkg.publisher}</div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {pkg.description}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                    <Terminal className="w-3 h-3 text-slate-400 shrink-0" />
                    <span className="truncate">{pkg.commandHint}</span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {pkg.installed && (
                      <button
                        onClick={() => onLaunchPackage(pkg)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-1 transition-colors whitespace-nowrap"
                      >
                        <Play className="w-3 h-3" />
                        <span>Ouvrir</span>
                      </button>
                    )}
                    <button
                      onClick={() => handleTriggeredInstall(pkg.id)}
                      disabled={isBusy}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                        pkg.installed
                          ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400'
                          : 'bg-sky-600 hover:bg-sky-500 text-white'
                      }`}
                    >
                      {isBusy ? (
                        <span>Configuration...</span>
                      ) : pkg.installed ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                          <span>Installé</span>
                        </>
                      ) : (
                        <>
                          <Download className="w-3.5 h-3.5" />
                          <span>Obtenir</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
