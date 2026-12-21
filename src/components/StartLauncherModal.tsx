import React, { useState } from 'react';
import {
  FileText,
  Search,
  ChevronRight,
  ChevronLeft,
  Power,
  RotateCcw,
  Settings,
  Folder,
  Activity,
  Moon,
  RefreshCw,
  Lock,
} from 'lucide-react';
import { AppId, DistroConfig, HybridPackage, UserProfileId, VfsNode } from '../types/os';
import { AppBrandIcon } from './BrandIcons';

interface StartLauncherModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenApp: (id: AppId) => void;
  packages: HybridPackage[];
  vfs: VfsNode[];
  distroConfig: DistroConfig;
  activeUser?: UserProfileId;
  onOpenFileInEditor: (file: VfsNode) => void;
  onResetWorkspace: () => void;
  onTriggerUefiReboot?: () => void;
  onLockSession?: () => void;
}

interface StartAppItem {
  id: AppId;
  name: string;
  shortName: string;
  desc: string;
}

export const StartLauncherModal: React.FC<StartLauncherModalProps> = ({
  isOpen,
  onClose,
  onOpenApp,
  vfs,
  activeUser = 'cedric',
  onOpenFileInEditor,
  onResetWorkspace,
  onTriggerUefiReboot,
  onLockSession,
}) => {
  const [query, setQuery] = useState('');
  const [showAllApps, setShowAllApps] = useState(false);
  const [showPowerMenu, setShowPowerMenu] = useState(false);

  if (!isOpen) return null;

  const pinnedApps: StartAppItem[] = [
    { id: 'lyra', name: 'Lyra IA Locale', shortName: 'Lyra IA', desc: 'Assistante locale hors-ligne (Alt+L)' },
    { id: 'brave', name: 'Brave Browser', shortName: 'Brave', desc: 'Navigateur Web & Bouclier Anti-Pub' },
    { id: 'outlook', name: 'Microsoft Outlook', shortName: 'Outlook', desc: 'Courrier, Calendrier & Contacts' },
    { id: 'files', name: 'Explorateur de fichiers', shortName: 'Explorateur', desc: 'Disque C:\\ & /home/cedric' },
    { id: 'packages', name: 'Microsoft / Aether Store', shortName: 'Store', desc: 'Applications .exe, Winget & Linux' },
    { id: 'xbox', name: 'Xbox Game Pass', shortName: 'Xbox', desc: 'Cloud Gaming 60 FPS & Proton-GE' },
    { id: 'studio', name: 'Paramètres', shortName: 'Paramètres', desc: 'Configuration complète AetherOS' },
    { id: 'editor', name: 'Visual Studio Code', shortName: 'VS Code', desc: 'Éditeur de code hybride' },
    { id: 'terminal', name: 'Windows Terminal', shortName: 'Terminal', desc: 'PowerShell, CMD & Bash' },
    { id: 'monitor', name: 'Gestionnaire des tâches', shortName: 'Tâches', desc: 'Processus, Performances & Services' },
    { id: 'devmgr', name: 'Gestionnaire de périphériques', shortName: 'Périphériques', desc: 'Matériel PCIe, USB & Pilotes DKMS' },
    { id: 'booster', name: 'Optimiseur Turbo', shortName: 'Turbo Boost', desc: 'Mode Gaming, Nettoyage & Noyau' },
    { id: 'control', name: 'Sécurité Defender', shortName: 'Defender', desc: 'Antivirus, Mises à jour & Disques' },
    { id: 'crystaldisk', name: 'CrystalDiskInfo', shortName: 'CrystalDisk', desc: 'Santé SSD NVMe S.M.A.R.T.' },
    { id: 'hwinfo', name: 'HWiNFO64', shortName: 'HWiNFO64', desc: 'Diagnostic & Sondes Matérielles' },
    { id: 'runtime', name: 'Exécuteur .EXE & Linux', shortName: 'Apps .EXE', desc: 'Steam DX12, Blender & Affinity' },
    { id: 'utilities', name: 'Calculatrice & Notes', shortName: 'Calculatrice', desc: 'Calculatrice, Notes & Presse-papiers' },
    { id: 'builder', name: 'Créateur d’ISO AetherOS', shortName: 'Créer ISO', desc: 'Patcher Clé USB Ventoy' },
    { id: 'welcome', name: 'Accueil AetherOS', shortName: 'Bienvenue', desc: 'Assistant Migration Windows 11' },
  ];

  const q = query.trim().toLowerCase();
  const filteredApps = pinnedApps.filter(
    (a) =>
      !q ||
      a.name.toLowerCase().includes(q) ||
      a.shortName.toLowerCase().includes(q) ||
      a.desc.toLowerCase().includes(q)
  );

  // Alphabetical grouping for authentic Windows 11 "Toutes les applications" view
  const sortedAllApps = [...filteredApps].sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  const groupedByLetter = sortedAllApps.reduce<Record<string, StartAppItem[]>>((acc, app) => {
    const letter = app.name[0].toUpperCase();
    if (!acc[letter]) acc[letter] = [];
    acc[letter].push(app);
    return acc;
  }, {});

  const recommendedFiles = vfs
    .filter((f) => f.type === 'file' && (!q || f.name.toLowerCase().includes(q)))
    .slice(0, 6);

  const launchApp = (id: AppId) => {
    onOpenApp(id);
    setShowPowerMenu(false);
    onClose();
  };

  return (
    <div
      onClick={() => {
        setShowPowerMenu(false);
        onClose();
      }}
      className="fixed inset-0 z-50 flex items-end justify-center pb-20 px-4 bg-[#03050c]/26 backdrop-blur-[2px]"
    >
      {/* Authentic Windows 11 Centered Start Menu with Translucent Cyberpunk 2077 Glass Gradient */}
      <div
        onClick={(e) => {
          e.stopPropagation();
          setShowPowerMenu(false);
        }}
        className="w-full max-w-[660px] rounded-xl border border-slate-200/60 dark:border-cyan-400/35 bg-gradient-to-br from-white/70 via-sky-50/66 to-fuchsia-50/66 dark:from-[#041d36]/62 dark:via-[#140a32]/60 dark:to-[#320728]/62 backdrop-blur-2xl backdrop-saturate-150 shadow-[0_24px_64px_rgba(0,0,0,0.65),0_0_36px_rgba(0,240,255,0.16)] overflow-hidden text-slate-900 dark:text-slate-100 relative"
      >
        {/* Top Subtle Cyberpunk Razor Trim */}
        <div
          aria-hidden="true"
          className="h-[2px] w-full bg-gradient-to-r from-[#00f0ff] via-[#ff2a6d] to-[#fcee0a]"
        />

        {/* Ambient Cyberpunk Dual-Tone Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-20 w-72 h-72 rounded-full bg-cyan-400/16 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-20 w-72 h-72 rounded-full bg-[#ff2a6d]/18 blur-3xl"
        />

        {/* =====================================================================
            TOP WINDOWS 11 SEARCH BAR
            ===================================================================== */}
        <div className="relative px-7 pt-6 pb-4">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-cyan-500 dark:text-cyan-400 absolute left-4 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher des applications, des paramètres et des documents"
              className="w-full pl-11 pr-4 py-2.5 text-sm rounded-full bg-white/60 dark:bg-[#050c1e]/60 border border-slate-300/70 dark:border-cyan-400/35 focus:border-cyan-400 focus:outline-none text-slate-900 dark:text-cyan-50 placeholder:text-slate-500 dark:placeholder:text-slate-300/75 shadow-inner transition-colors"
              autoFocus
            />
          </div>
        </div>

        {/* =====================================================================
            MIDDLE CONTENT: PINNED GRID (OR ALL APPS A-Z) + RECOMMENDED FILES
            ===================================================================== */}
        <div className="relative px-7 pb-5 max-h-[58vh] overflow-y-auto space-y-6">
          {!showAllApps ? (
            <>
              {/* WINDOWS 11 "ÉPINGLÉ" SECTION */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold font-display tracking-wide text-slate-900 dark:text-white">
                    Épinglé
                  </span>
                  <button
                    onClick={() => setShowAllApps(true)}
                    className="px-2.5 py-1 rounded-md bg-white/50 dark:bg-white/8 hover:bg-white/75 dark:hover:bg-cyan-400/18 border border-slate-200/70 dark:border-cyan-400/20 text-[11px] font-semibold flex items-center gap-1 transition-colors"
                  >
                    <span>Toutes les applications</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {filteredApps.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">
                    Aucune application trouvée pour « {query} ».
                  </div>
                ) : (
                  /* Authentic Windows 11 6-Column Frameless App Icon Grid */
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-x-2 gap-y-3.5">
                    {filteredApps.map((app) => (
                      <button
                        key={app.id}
                        onClick={() => launchApp(app.id)}
                        title={`${app.name} — ${app.desc}`}
                        className="group flex flex-col items-center text-center px-1.5 py-2 rounded-lg bg-transparent hover:bg-white/45 dark:hover:bg-cyan-400/12 active:scale-95 transition-all"
                      >
                        <div className="mb-1.5 transition-transform duration-150 group-hover:scale-110">
                          <AppBrandIcon appId={app.id} size="md" />
                        </div>
                        <span className="text-[11px] font-semibold text-slate-800 dark:text-slate-100 group-hover:text-cyan-600 dark:group-hover:text-cyan-200 leading-tight truncate w-full">
                          {app.shortName}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </section>

              {/* WINDOWS 11 "NOS RECOMMANDATIONS" SECTION */}
              <section className="space-y-2.5 pt-2 border-t border-slate-200/50 dark:border-cyan-400/15">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold font-display tracking-wide text-slate-900 dark:text-white">
                    Nos recommandations
                  </span>
                  <button
                    onClick={() => launchApp('files')}
                    className="px-2.5 py-1 rounded-md bg-white/45 dark:bg-white/8 hover:bg-white/75 dark:hover:bg-cyan-400/18 border border-slate-200/60 dark:border-cyan-400/20 text-[11px] font-semibold flex items-center gap-1 transition-colors"
                  >
                    <span>Plus</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {recommendedFiles.map((file) => (
                    <button
                      key={file.id}
                      onClick={() => {
                        onOpenFileInEditor(file);
                        onClose();
                      }}
                      className="flex items-center gap-3 px-2.5 py-2 rounded-lg bg-transparent hover:bg-white/45 dark:hover:bg-cyan-400/12 text-left transition-colors"
                    >
                      <div className="w-8 h-8 rounded-md bg-cyan-500/15 dark:bg-cyan-400/15 flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4 text-cyan-600 dark:text-cyan-300" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                          {file.name}
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-300/75 truncate">
                          {file.modified} · {file.winPath}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            </>
          ) : (
            /* WINDOWS 11 "TOUTES LES APPLICATIONS" ALPHABETICAL LIST */
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold font-display tracking-wide text-slate-900 dark:text-white">
                  Toutes les applications
                </span>
                <button
                  onClick={() => setShowAllApps(false)}
                  className="px-2.5 py-1 rounded-md bg-white/50 dark:bg-white/8 hover:bg-white/75 dark:hover:bg-cyan-400/18 border border-slate-200/70 dark:border-cyan-400/20 text-[11px] font-semibold flex items-center gap-1 transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Retour</span>
                </button>
              </div>

              <div className="space-y-3">
                {Object.keys(groupedByLetter).map((letter) => (
                  <div key={letter} className="space-y-1">
                    <div className="px-2 text-xs font-bold font-display text-cyan-600 dark:text-cyan-300">
                      {letter}
                    </div>
                    {groupedByLetter[letter].map((app) => (
                      <button
                        key={app.id}
                        onClick={() => launchApp(app.id)}
                        className="w-full flex items-center gap-3 px-2.5 py-2 rounded-lg hover:bg-white/45 dark:hover:bg-cyan-400/12 text-left transition-colors"
                      >
                        <AppBrandIcon appId={app.id} size="sm" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                            {app.name}
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-300/75 truncate">
                            {app.desc}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* =====================================================================
            BOTTOM WINDOWS 11 USER PROFILE & POWER BAR
            ===================================================================== */}
        <div className="relative px-7 py-3 border-t border-slate-200/50 dark:border-cyan-400/20 bg-gradient-to-r from-white/50 via-sky-50/48 to-fuchsia-50/48 dark:from-[#04182c]/58 dark:via-[#140a2e]/56 dark:to-[#2c0725]/58 flex items-center justify-between gap-4">
          {/* Left: User Profile */}
          <button
            onClick={() => launchApp('studio')}
            title="Ouvrir les paramètres du compte utilisateur"
            className="flex items-center gap-2.5 px-2 py-1 -ml-2 rounded-lg hover:bg-white/45 dark:hover:bg-cyan-400/15 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 via-indigo-600 to-fuchsia-600 text-white font-bold font-display text-xs flex items-center justify-center shadow-sm">
              {activeUser === 'guest' ? 'IN' : 'CD'}
            </div>
            <div className="text-left">
              <span className="text-xs font-bold text-slate-900 dark:text-white block leading-tight">
                {activeUser === 'guest' ? 'Invité' : 'Cédric'}
              </span>
              <span className="text-[10px] font-mono text-slate-500 dark:text-cyan-300/75 block">
                {activeUser === 'guest' ? 'Session Sandbox' : 'Administrateur'}
              </span>
            </div>
          </button>

          {/* Right: Classic Windows 11 Quick Folders + Settings + Power Menu */}
          <div className="flex items-center gap-1 relative">
            <button
              onClick={() => launchApp('files')}
              title="Explorateur de fichiers"
              aria-label="Explorateur de fichiers"
              className="p-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-white/50 dark:hover:bg-cyan-400/15 transition-colors"
            >
              <Folder className="w-4 h-4" />
            </button>
            <button
              onClick={() => launchApp('monitor')}
              title="Gestionnaire des tâches (Ctrl+Shift+Echap)"
              aria-label="Gestionnaire des tâches"
              className="p-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-white/50 dark:hover:bg-cyan-400/15 transition-colors"
            >
              <Activity className="w-4 h-4" />
            </button>
            <button
              onClick={() => launchApp('studio')}
              title="Paramètres Système AetherOS"
              aria-label="Paramètres"
              className="p-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-white/50 dark:hover:bg-cyan-400/15 transition-colors"
            >
              <Settings className="w-4 h-4" />
            </button>

            {/* Power Button with Windows 11 Flyout Menu */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowPowerMenu((v) => !v);
                }}
                title="Marche / Arrêt"
                aria-label="Marche / Arrêt"
                className="p-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-rose-500/20 hover:text-rose-400 transition-colors"
              >
                <Power className="w-4 h-4" />
              </button>

              {showPowerMenu && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute right-0 bottom-11 w-56 py-1.5 rounded-lg border border-slate-200/70 dark:border-cyan-400/40 bg-gradient-to-br from-white/90 via-sky-50/90 to-fuchsia-50/90 dark:from-[#042138]/92 dark:via-[#140a32]/92 dark:to-[#35072b]/92 backdrop-blur-2xl shadow-2xl text-xs z-50"
                >
                  <button
                    onClick={() => {
                      setShowPowerMenu(false);
                      onClose();
                      onLockSession?.();
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-cyan-400/15 flex items-center justify-between gap-2"
                  >
                    <span className="flex items-center gap-2.5">
                      <Lock className="w-3.5 h-3.5 text-fuchsia-400" />
                      <span>Verrouiller la session</span>
                    </span>
                    <span className="text-[9px] font-mono opacity-65">Alt+⇧+L</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowPowerMenu(false);
                      onClose();
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-cyan-400/15 flex items-center gap-2.5"
                  >
                    <Moon className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Mettre en veille</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowPowerMenu(false);
                      onClose();
                      onTriggerUefiReboot?.();
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-cyan-400/15 flex items-center gap-2.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
                    <span>Redémarrer (UEFI)</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowPowerMenu(false);
                      onResetWorkspace();
                      onClose();
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-rose-500/15 hover:text-rose-400 flex items-center gap-2.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Réinitialiser le bureau</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
