import React, { useState } from 'react';
import {
  Shield,
  Lock,
  RotateCw,
  ArrowLeft,
  ArrowRight,
  Plus,
  X,
  Download,
  ExternalLink,
  Search,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { AppBrandIcon } from '../BrandIcons';
import { PackageFormat } from '../../types/os';

interface BraveBrowserAppProps {
  onDownloadInstallerToOS: (fileName: string, format: PackageFormat) => void;
  onOpenStore: () => void;
}

interface BrowserTab {
  id: string;
  title: string;
  url: string;
  pageType: 'home' | 'downloads' | 'docs' | 'web';
}

export const BraveBrowserApp: React.FC<BraveBrowserAppProps> = ({
  onDownloadInstallerToOS,
  onOpenStore,
}) => {
  const [tabs, setTabs] = useState<BrowserTab[]>([
    {
      id: 'tab-1',
      title: 'Brave Search & Portail AetherOS',
      url: 'https://search.brave.com/aetheros-hybrid',
      pageType: 'home',
    },
    {
      id: 'tab-2',
      title: 'Téléchargements Directs Windows (.exe) & Linux',
      url: 'https://hub.aetheros.org/direct-downloads',
      pageType: 'downloads',
    },
  ]);
  const [activeTabId, setActiveTabId] = useState<string>('tab-1');
  const [urlInput, setUrlInput] = useState<string>('https://search.brave.com/aetheros-hybrid');
  const [shieldsUp, setShieldsUp] = useState<boolean>(true);
  const [trackersBlocked, setTrackersBlocked] = useState<number>(1428);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [downloadedNotice, setDownloadedNotice] = useState<string | null>(null);

  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0];

  const switchTab = (tab: BrowserTab) => {
    setActiveTabId(tab.id);
    setUrlInput(tab.url);
  };

  const sanitizeBrowserUrl = (rawUrl: string): string => {
    const trimmed = rawUrl.trim();
    if (!trimmed) return 'https://search.brave.com/aetheros-hybrid';
    if (/^(javascript|data|vbscript|file):/i.test(trimmed)) {
      return 'https://search.brave.com/blocked-unsafe-scheme';
    }
    if (!/^https?:\/\//i.test(trimmed)) {
      return `https://search.brave.com/search?q=${encodeURIComponent(trimmed)}`;
    }
    return trimmed;
  };

  const navigateToPage = (pageType: BrowserTab['pageType'], customUrl?: string, customTitle?: string) => {
    const rawTarget =
      customUrl ||
      (pageType === 'home'
        ? 'https://search.brave.com/aetheros-hybrid'
        : pageType === 'downloads'
        ? 'https://hub.aetheros.org/direct-downloads'
        : 'https://docs.aetheros.org/btrfs-win32-architecture');
    const nextUrl = sanitizeBrowserUrl(rawTarget);
    const nextTitle =
      customTitle ||
      (pageType === 'home'
        ? 'Brave Search & Portail AetherOS'
        : pageType === 'downloads'
        ? 'Téléchargements Directs (.exe / .deb / .flatpak)'
        : 'Documentation Noyau & Btrfs');

    setTabs((prev) =>
      prev.map((t) =>
        t.id === activeTab.id
          ? { ...t, pageType, url: nextUrl, title: nextTitle }
          : t
      )
    );
    setUrlInput(nextUrl);
    if (shieldsUp) {
      setTrackersBlocked((n) => n + Math.floor(3 + Math.random() * 8));
    }
  };

  const addNewTab = () => {
    const newId = `tab-${Date.now()}`;
    const newTab: BrowserTab = {
      id: newId,
      title: 'Nouvel onglet Brave',
      url: 'https://search.brave.com',
      pageType: 'home',
    };
    setTabs((prev) => [...prev, newTab]);
    setActiveTabId(newId);
    setUrlInput(newTab.url);
  };

  const closeTab = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (tabs.length === 1) return;
    const next = tabs.filter((t) => t.id !== id);
    setTabs(next);
    if (activeTabId === id) {
      setActiveTabId(next[0].id);
      setUrlInput(next[0].url);
    }
  };

  const handleDownloadAndInstall = (fileName: string, format: PackageFormat) => {
    onDownloadInstallerToOS(fileName, format);
    setDownloadedNotice(
      `« ${fileName} » enregistré dans /home/cedric/Téléchargements (C:\\Users\\cedric\\Downloads) et installé !`
    );
    setTimeout(() => setDownloadedNotice(null), 4500);
  };

  const webDownloadCatalog: {
    title: string;
    fileName: string;
    format: PackageFormat;
    size: string;
    desc: string;
  }[] = [
    {
      title: 'Steam Setup Windows (DirectX 12 Proton)',
      fileName: 'SteamSetup_Win64.exe',
      format: 'Win32 Installer (.exe / .msi)',
      size: '410 Mo',
      desc: 'Installateur officiel Windows .exe exécuté nativement via le pont Proton-GE d’AetherOS.',
    },
    {
      title: 'VLC Media Player 4.0 (Wayland & Win32)',
      fileName: 'vlc-4.0.0-win64.msi',
      format: 'Win32 Installer (.exe / .msi)',
      size: '68 Mo',
      desc: 'Lecteur multimédia universel avec décodage matériel NVDEC/VAAPI.',
    },
    {
      title: 'GIMP 3.0 Studio Native Linux',
      fileName: 'gimp-3.0-x86_64.flatpak',
      format: 'Flatpak / AppImage Sandbox',
      size: '240 Mo',
      desc: 'Retouche photo professionnelle compilée pour Wayland.',
    },
    {
      title: '7-Zip & NanaZip Archive Manager',
      fileName: '7z2409-x64.exe',
      format: 'Win32 Installer (.exe / .msi)',
      size: '4,5 Mo',
      desc: 'Gestionnaire d’archives ultra-rapide intégré au menu contextuel.',
    },
  ];

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-100">
      {/* Top Tab Bar */}
      <div className="flex items-center justify-between px-3 pt-2 bg-slate-900 border-b border-slate-800">
        <div className="flex items-center gap-1 overflow-x-auto">
          {tabs.map((tab) => {
            const isSelected = tab.id === activeTab.id;
            return (
              <div
                key={tab.id}
                onClick={() => switchTab(tab)}
                className={`group flex items-center gap-2 px-3.5 py-2 rounded-t-xl text-xs font-medium cursor-pointer transition-colors max-w-[230px] ${
                  isSelected
                    ? 'bg-slate-950 text-white border-t border-x border-slate-800'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                }`}
              >
                <AppBrandIcon appId="brave" size="sm" />
                <span className="truncate">{tab.title}</span>
                {tabs.length > 1 && (
                  <button
                    onClick={(e) => closeTab(tab.id, e)}
                    className="opacity-60 hover:opacity-100 p-0.5 rounded hover:bg-slate-800"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}

          <button
            onClick={addNewTab}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 ml-1"
            title="Nouvel onglet Brave"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Brave Shields Telemetry Counter */}
        <div className="hidden sm:flex items-center gap-2 pb-1.5 text-[11px] font-mono text-orange-400">
          <Shield className="w-3.5 h-3.5" />
          <span>Brave Shields : {shieldsUp ? `${trackersBlocked} traqueurs bloqués` : 'Désactivé'}</span>
        </div>
      </div>

      {/* Omnibox Navigation Bar */}
      <div className="flex flex-wrap items-center gap-2 px-3.5 py-2 bg-slate-950 border-b border-slate-800">
        <div className="flex items-center gap-1">
          <button
            onClick={() => navigateToPage('home')}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            title="Accueil Brave"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => navigateToPage('downloads')}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            title="Page Téléchargements"
          >
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setTrackersBlocked((n) => n + 2)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            title="Actualiser"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* URL Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (urlInput.includes('download')) {
              navigateToPage('downloads', urlInput);
            } else if (urlInput.includes('doc')) {
              navigateToPage('docs', urlInput);
            } else {
              navigateToPage('web', urlInput, `Brave : ${urlInput}`);
            }
          }}
          className="flex-1 flex items-center bg-slate-900 border border-slate-800 focus-within:border-orange-500/60 rounded-xl px-3 py-1.5 text-xs"
        >
          <Lock className="w-3.5 h-3.5 text-emerald-400 mr-2 shrink-0" />
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            className="w-full bg-transparent text-slate-100 focus:outline-none font-mono text-xs"
          />
        </form>

        {/* Brave Lion Shield Toggle */}
        <button
          onClick={() => setShieldsUp((v) => !v)}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-colors ${
            shieldsUp
              ? 'bg-orange-500/15 border-orange-500/40 text-orange-300'
              : 'bg-slate-900 border-slate-800 text-slate-500'
          }`}
        >
          <Shield className="w-3.5 h-3.5" />
          <span>Shields {shieldsUp ? 'UP' : 'DOWN'}</span>
        </button>
      </div>

      {/* Bookmarks Bar */}
      <div className="flex items-center gap-3 px-4 py-1.5 bg-slate-900/60 border-b border-slate-800/80 text-[11px] text-slate-300 overflow-x-auto">
        <button
          onClick={() => navigateToPage('home')}
          className="hover:text-orange-400 transition-colors whitespace-nowrap"
        >
          Accueil Brave Search
        </button>
        <span className="text-slate-700">·</span>
        <button
          onClick={() => navigateToPage('downloads')}
          className="hover:text-orange-400 transition-colors whitespace-nowrap font-semibold text-orange-300"
        >
          Télécharger Apps Windows (.exe) & Linux
        </button>
        <span className="text-slate-700">·</span>
        <button
          onClick={() => navigateToPage('docs')}
          className="hover:text-orange-400 transition-colors whitespace-nowrap"
        >
          Architecture Btrfs & Noyau Hybride
        </button>
        <span className="text-slate-700">·</span>
        <button
          onClick={onOpenStore}
          className="hover:text-sky-400 transition-colors whitespace-nowrap text-sky-400"
        >
          Ouvrir Aether Store (MSIX + Flatpak)
        </button>
      </div>

      {downloadedNotice && (
        <div className="mx-4 mt-3 px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{downloadedNotice}</span>
        </div>
      )}

      {/* Viewport Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {activeTab.pageType === 'home' && (
          <div className="max-w-2xl mx-auto space-y-6 py-4">
            <div className="flex flex-col items-center text-center space-y-2">
              <AppBrandIcon appId="brave" size="lg" />
              <h2 className="text-xl font-bold font-display text-white">
                Brave Browser Natif — Édition AetherOS Zero-Telemetry
              </h2>
              <p className="text-xs text-slate-400 max-w-lg">
                Navigateur par défaut compilé pour Wayland avec blocage natif des publicités, protection contre le pistage et intégration directe à l’Installateur Universel Windows/Linux.
              </p>
            </div>

            {/* Search Box */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!searchQuery.trim()) return;
                navigateToPage(
                  'downloads',
                  `https://search.brave.com/search?q=${encodeURIComponent(searchQuery)}`
                );
              }}
              className="flex items-center bg-slate-900 border border-slate-800 focus-within:border-orange-500 rounded-2xl p-2 shadow-lg"
            >
              <Search className="w-4 h-4 text-slate-400 ml-2 mr-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher sur le Web privé avec Brave Search ou chercher un logiciel .exe..."
                className="flex-1 bg-transparent text-xs text-white focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-semibold transition-colors"
              >
                Rechercher
              </button>
            </form>

            {/* Privacy Stats Cards */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800">
                <div className="text-lg font-bold font-mono text-orange-400 tabular-nums">
                  {trackersBlocked}
                </div>
                <div className="text-[11px] text-slate-400">Publicités & Traqueurs bloqués</div>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800">
                <div className="text-lg font-bold font-mono text-emerald-400 tabular-nums">
                  42,8 Mo
                </div>
                <div className="text-[11px] text-slate-400">Données économisées</div>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800">
                <div className="text-lg font-bold font-mono text-sky-400 tabular-nums">
                  HTTPS + DoH
                </div>
                <div className="text-[11px] text-slate-400">DNS Chiffré Actif</div>
              </div>
            </div>
          </div>
        )}

        {activeTab.pageType === 'downloads' && (
          <div className="max-w-3xl mx-auto space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white">
                  Téléchargement Direct d’Installateurs (.exe, .msi, .flatpak, .deb)
                </h3>
                <p className="text-xs text-slate-400">
                  Tout fichier téléchargé dans Brave s’enregistre automatiquement dans votre dossier <strong>Téléchargements</strong> (Btrfs) et s’installe en 1 clic.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {webDownloadCatalog.map((item) => (
                <div
                  key={item.fileName}
                  className="p-4 rounded-2xl border border-slate-800 bg-slate-900/80 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="text-[11px] font-mono text-orange-400">
                      {item.format} · {item.size}
                    </div>
                    <div className="text-sm font-bold text-white">{item.title}</div>
                    <p className="text-xs text-slate-400">{item.desc}</p>
                  </div>

                  <button
                    onClick={() => handleDownloadAndInstall(item.fileName, item.format)}
                    className="w-full py-2 px-3 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Télécharger & Installer ({item.fileName})</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {(activeTab.pageType === 'docs' || activeTab.pageType === 'web') && (
          <div className="max-w-2xl mx-auto p-5 rounded-2xl border border-slate-800 bg-slate-900/70 space-y-3 text-xs leading-relaxed">
            <div className="text-orange-400 font-mono">{activeTab.url}</div>
            <h3 className="text-base font-bold text-white">
              Système de Fichiers Btrfs & Exécution Hybride Windows/Linux
            </h3>
            <p className="text-slate-300">
              AetherOS utilise nativement <strong>Btrfs (B-tree File System)</strong> avec compression transparente <code>zstd</code> et snapshots Copy-on-Write instantanés. Vos dossiers personnels (Documents, Images, Téléchargements, Vidéos, Musique) sont accessibles simultanément par vos logiciels Linux (<code>/home/cedric/...</code>) et vos applications Windows (<code>C:\Users\cedric\...</code>).
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
