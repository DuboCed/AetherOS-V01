import React, { useState } from 'react';
import {
  Sparkles,
  Gamepad2,
  Palette,
  Terminal,
  ShieldCheck,
  Zap,
  CheckCircle2,
  ArrowRight,
  FolderSync,
  Play,
  Cpu,
  Heart,
  Layers,
} from 'lucide-react';
import { AppId, ExecutableTargetId } from '../../types/os';
import { WALLPAPERS } from '../../data/initialOSData';

interface WelcomeHubAppProps {
  onOpenApp: (id: AppId) => void;
  onLaunchRuntimeApp: (target: ExecutableTargetId, customName?: string) => void;
  onApplyUserProfile: (profile: 'gamer' | 'creator' | 'developer' | 'serenity') => void;
  onImportWindowsData: () => void;
  windowsImported: boolean;
}

export const WelcomeHubApp: React.FC<WelcomeHubAppProps> = ({
  onOpenApp,
  onLaunchRuntimeApp,
  onApplyUserProfile,
  onImportWindowsData,
  windowsImported,
}) => {
  const [activeTab, setActiveTab] = useState<'discover' | 'migration' | 'comparison'>('discover');
  const [selectedProfile, setSelectedProfile] = useState<'gamer' | 'creator' | 'developer' | 'serenity'>('gamer');
  const [migrationChecks, setMigrationChecks] = useState({
    steamGames: true,
    desktopDocs: true,
    browserBookmarks: true,
    exeShortcuts: true,
  });

  const userProfiles = [
    {
      id: 'gamer' as const,
      title: 'Joueur PC & DirectX 12',
      kicker: 'Performances Maximales · Zéro Lag',
      desc: 'Vos jeux Steam, Epic et .exe se lancent en 1 clic via Proton-Vulkan avec +14% de FPS stables et aucun service Windows superflu en arrière-plan.',
      actionLabel: 'Tester Steam & DirectX 12',
      targetApp: 'pkg-steam-proton' as ExecutableTargetId,
      icon: <Gamepad2 className="w-5 h-5 text-amber-500" />,
    },
    {
      id: 'creator' as const,
      title: 'Créateur, Design & 3D',
      kicker: 'Blender ELF + Suite Windows .exe',
      desc: 'Combinez la vitesse de rendu Linux sur Blender 4.3 avec vos logiciels Windows habituels (Affinity, outils .exe) dans une interface fluide.',
      actionLabel: 'Lancer Studio 3D & Design',
      targetApp: 'pkg-blender' as ExecutableTargetId,
      icon: <Palette className="w-5 h-5 text-sky-500" />,
    },
    {
      id: 'serenity' as const,
      title: 'Quotidien Simple & Privé',
      kicker: 'Familiarité Windows · Zéro Pub',
      desc: 'Retrouvez vos repères habituels (barre centrée, disque C:\\, double-clic .exe) sans jamais subir de redémarrage forcé ni d’espionnage publicitaire.',
      actionLabel: 'Ouvrir l’Explorateur C:\\',
      openSystemApp: 'files' as AppId,
      icon: <Heart className="w-5 h-5 text-rose-500" />,
    },
    {
      id: 'developer' as const,
      title: 'Développeur & Power-User',
      kicker: 'Docker Natif · Auto-Tiling · Dual Shell',
      desc: 'Conteneurs Linux sans machine virtuelle lourde, pavage automatique des fenêtres au clavier et terminal unifié Bash + PowerShell.',
      actionLabel: 'Ouvrir Docker & Terminal',
      targetApp: 'pkg-docker' as ExecutableTargetId,
      icon: <Terminal className="w-5 h-5 text-emerald-500" />,
    },
  ];

  return (
    <div className="flex flex-col h-full bg-white dark:bg-[#070b15] text-slate-900 dark:text-slate-100 overflow-y-auto">
      {/* Hero Banner with Futuristic Neo-Tokyo Cyberpunk Backdrop */}
      <div className="relative overflow-hidden border-b border-slate-200 dark:border-cyan-500/30 bg-[#050811] text-white px-6 py-6">
        <img
          src={WALLPAPERS[0].url}
          alt="AetherOS Cyberpunk Hero"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-40 pointer-events-none"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050811] via-[#050811]/88 to-[#050811]/45 pointer-events-none" />
        <div className="absolute inset-0 cyber-grid-overlay pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="flex items-center gap-2 text-xs text-cyan-300 font-mono">
              <span>AetherOS 24.11 « Night Core »</span>
              <span aria-hidden="true">·</span>
              <span>Familiarité Windows</span>
              <span aria-hidden="true">·</span>
              <span>Noyau Hybride AetherOS</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-display tracking-wide text-white text-balance">
              Changez d’OS sans perdre vos habitudes, ni vos logiciels.
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Conçu pour tous les utilisateurs PC : lancez vos applications Windows (<code className="text-cyan-300">.exe</code>), Xbox Game Pass et Linux d’un simple clic, récupérez <strong className="text-[#fcee0a]">3,2 Go de mémoire RAM</strong> et profitez d’une interface rapide sans publicités.
            </p>
          </div>

          {/* Real-time Telemetry Benefits Strip */}
          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            <div className="p-3 rounded-md bg-[#080f1e]/85 backdrop-blur-md border border-cyan-400/35 text-center">
              <div className="text-lg font-bold font-mono tabular-nums text-cyan-300">640 Mo</div>
              <div className="text-[11px] text-slate-200">RAM au repos</div>
              <div className="text-[10px] text-slate-400">vs 4,1 Go Win11</div>
            </div>
            <div className="p-3 rounded-md bg-[#080f1e]/85 backdrop-blur-md border border-[#fcee0a]/35 text-center">
              <div className="text-lg font-bold font-mono tabular-nums text-[#fcee0a]">100%</div>
              <div className="text-[11px] text-slate-200">Apps .exe & Linux</div>
              <div className="text-[10px] text-slate-400">Double-clic natif</div>
            </div>
            <div className="p-3 rounded-md bg-[#080f1e]/85 backdrop-blur-md border border-emerald-400/35 text-center">
              <div className="text-lg font-bold font-mono tabular-nums text-emerald-400">0 Pub</div>
              <div className="text-[11px] text-slate-200">Zéro Télémétrie</div>
              <div className="text-[10px] text-slate-400">100% Privé</div>
            </div>
          </div>
        </div>

        {/* Navigation Segmented Tabs inside Hero */}
        <div className="relative z-10 mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-cyan-500/20">
          <div className="flex items-center gap-1 p-1 bg-[#050811]/90 border border-cyan-500/25 rounded-md">
            <button
              onClick={() => setActiveTab('discover')}
              className={`px-3.5 py-1.5 rounded-sm text-xs font-medium transition-colors whitespace-nowrap ${
                activeTab === 'discover'
                  ? 'bg-cyan-400 text-slate-950 font-bold'
                  : 'text-slate-300 hover:text-cyan-200'
              }`}
            >
              1. Choisir mon Profil PC
            </button>
            <button
              onClick={() => setActiveTab('migration')}
              className={`px-3.5 py-1.5 rounded-sm text-xs font-medium transition-colors whitespace-nowrap ${
                activeTab === 'migration'
                  ? 'bg-cyan-400 text-slate-950 font-bold'
                  : 'text-slate-300 hover:text-cyan-200'
              }`}
            >
              2. Importer mon PC Windows en 1 Clic
            </button>
            <button
              onClick={() => setActiveTab('comparison')}
              className={`px-3.5 py-1.5 rounded-sm text-xs font-medium transition-colors whitespace-nowrap ${
                activeTab === 'comparison'
                  ? 'bg-cyan-400 text-slate-950 font-bold'
                  : 'text-slate-300 hover:text-cyan-200'
              }`}
            >
              3. Pourquoi quitter Windows 11 ?
            </button>
          </div>

          <button
            onClick={() => onOpenApp('builder')}
            className="px-4 py-1.5 cyber-chamfer-sm text-xs font-bold font-display tracking-wide bg-[#fcee0a] text-slate-950 hover:bg-[#fff44f] transition-colors flex items-center gap-1.5 whitespace-nowrap shadow-[0_0_18px_rgba(252,238,10,0.3)]"
          >
            <Cpu className="w-3.5 h-3.5 text-slate-950" />
            <span>Personnaliser & Créer mon ISO</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="p-6 flex-1 space-y-6">
        {/* TAB 1: DISCOVER & PROFILES */}
        {activeTab === 'discover' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
                  Quel utilisateur PC êtes-vous aujourd’hui ?
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Cliquez sur un profil pour adapter instantanément l’ergonomie d’AetherOS et tester une application concrète.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {userProfiles.map((prof) => {
                const isSelected = selectedProfile === prof.id;
                return (
                  <div
                    key={prof.id}
                    onClick={() => {
                      setSelectedProfile(prof.id);
                      onApplyUserProfile(prof.id);
                    }}
                    className={`p-4 rounded-md border transition-all cursor-pointer flex flex-col justify-between gap-4 ${
                      isSelected
                        ? 'border-cyan-400/70 bg-cyan-500/5 dark:bg-cyan-500/10 shadow-[0_0_20px_rgba(0,240,255,0.08)]'
                        : 'border-slate-200 dark:border-cyan-500/20 bg-slate-50/50 dark:bg-[#0b1222]/70 hover:border-slate-300 dark:hover:border-cyan-400/45'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="p-2 rounded-md bg-white dark:bg-[#060913] border border-slate-200/80 dark:border-cyan-500/30">
                            {prof.icon}
                          </div>
                          <div>
                            <h3 className="text-sm font-bold font-display tracking-wide text-slate-900 dark:text-white">
                              {prof.title}
                            </h3>
                            <div className="text-[11px] text-slate-500 dark:text-cyan-300/75">
                              {prof.kicker}
                            </div>
                          </div>
                        </div>
                        {isSelected && (
                          <span className="text-xs font-semibold font-mono text-cyan-600 dark:text-cyan-300">
                            Actif
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {prof.desc}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2.5 border-t border-slate-200/70 dark:border-cyan-500/15">
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        Configuration automatique du bureau
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedProfile(prof.id);
                          onApplyUserProfile(prof.id);
                          if (prof.targetApp) {
                            onLaunchRuntimeApp(prof.targetApp);
                          } else if (prof.openSystemApp) {
                            onOpenApp(prof.openSystemApp);
                          }
                        }}
                        className="px-3 py-1.5 rounded-sm text-xs font-bold bg-cyan-400 hover:bg-cyan-300 text-slate-950 flex items-center gap-1.5 transition-colors"
                      >
                        <Play className="w-3 h-3" />
                        <span>{prof.actionLabel}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: 1-CLICK WINDOWS MIGRATION ASSISTANT */}
        {activeTab === 'migration' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-7 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 space-y-4">
              <div>
                <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1">
                  Assistant de Transition Transparente (Sans Formatage Forcé)
                </div>
                <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
                  Importez votre environnement Windows 10 / 11 en 30 secondes
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                  AetherOS détecte votre partition Windows (<code>C:\Users</code>) et monte vos dossiers, vos jeux Steam et vos logiciels <code>.exe</code> directement sur votre nouveau bureau sans dupliquer les fichiers.
                </p>
              </div>

              <div className="space-y-2.5">
                {[
                  {
                    key: 'steamGames' as const,
                    title: 'Bibliothèque de Jeux Steam, Epic & Battle.net',
                    detail: 'Relie vos jeux existants au moteur Proton-GE DirectX 12 sans rien retélécharger.',
                  },
                  {
                    key: 'desktopDocs' as const,
                    title: 'Documents, Images & Bureau Windows (C:\\Users\\cedric)',
                    detail: 'Synchronisation bidirectionnelle transparente avec /home/cedric.',
                  },
                  {
                    key: 'exeShortcuts' as const,
                    title: 'Logiciels Windows (.exe / .msi) & Suites Créatives',
                    detail: 'Crée les lanceurs natifs Wayland pour Affinity, Office et vos utilitaires.',
                  },
                  {
                    key: 'browserBookmarks' as const,
                    title: 'Profils Navigateurs, Favoris & Mots de passe',
                    detail: 'Importe vos sessions Chrome, Brave, Edge ou Firefox.',
                  },
                ].map((item) => (
                  <label
                    key={item.key}
                    className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 cursor-pointer hover:border-sky-500/50 transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={migrationChecks[item.key]}
                      onChange={(e) =>
                        setMigrationChecks((prev) => ({
                          ...prev,
                          [item.key]: e.target.checked,
                        }))
                      }
                      className="mt-0.5 accent-sky-600 w-4 h-4 rounded"
                    />
                    <div className="text-xs">
                      <div className="font-bold text-slate-900 dark:text-white">{item.title}</div>
                      <div className="text-slate-500 dark:text-slate-400 mt-0.5">{item.detail}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 rounded-xl bg-sky-500/10 text-sky-500">
                    <FolderSync className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      Résumé de votre Migration
                    </div>
                    <div className="text-xs text-slate-500">
                      Pont Btrfs + NTFS Direct
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Espace disque économisé :</span>
                    <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">28,4 Go</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Mémoire RAM libérée :</span>
                    <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">+3 200 Mo</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Services espions désactivés :</span>
                    <span className="font-mono font-semibold text-sky-600 dark:text-sky-400">42 télémétries</span>
                  </div>
                </div>

                {windowsImported && (
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>
                      Vos raccourcis et fichiers Windows ont été importés dans l’Explorateur VFS (/home/cedric) !
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <button
                  onClick={onImportWindowsData}
                  className="w-full py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {windowsImported
                      ? 'Migration Effectuée — Ouvrir mes Fichiers'
                      : 'Simuler l’Importation de mon PC Windows'}
                  </span>
                </button>
                <button
                  onClick={() => onOpenApp('files')}
                  className="w-full py-2 px-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-xs font-medium transition-colors"
                >
                  Parcourir le disque hybride C:\ &harr; /home
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: WHY SWITCH FROM WINDOWS 11 */}
        {activeTab === 'comparison' && (
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
                Tout ce que vous aimez sur Windows, sans ce qui vous ralentit
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Comparaison mesurée sur une station de travail standard (16 Go RAM, SSD NVMe).
              </p>
            </div>

            <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100/90 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300">
                    <th className="py-3 px-4 font-bold">Expérience au Quotidien</th>
                    <th className="py-3 px-4 font-bold">Windows 11 Standard</th>
                    <th className="py-3 px-4 font-bold">Linux Traditionnel</th>
                    <th className="py-3 px-4 font-bold text-sky-600 dark:text-sky-400">
                      AetherOS 24.11 (Le Meilleur des 2)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 tabular-nums">
                  <tr>
                    <td className="py-3 px-4 font-semibold">Lancer un logiciel ou jeu .exe</td>
                    <td className="py-3 px-4 text-slate-500">Double-clic natif</td>
                    <td className="py-3 px-4 text-slate-500">Configuration Wine manuelle</td>
                    <td className="py-3 px-4 font-semibold text-emerald-600 dark:text-emerald-400">
                      Double-clic natif transparent (Proton-Vulkan)
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold">Consommation RAM au démarrage</td>
                    <td className="py-3 px-4 text-rose-500 font-mono">3 900 Mo – 4 500 Mo</td>
                    <td className="py-3 px-4 text-slate-500 font-mono">580 Mo</td>
                    <td className="py-3 px-4 font-semibold text-emerald-600 dark:text-emerald-400 font-mono">
                      640 Mo (84% de RAM libre en plus)
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold">Mises à jour système</td>
                    <td className="py-3 px-4 text-rose-500">Redémarrages forcés & écrans bleus</td>
                    <td className="py-3 px-4 text-slate-500">En ligne de commande</td>
                    <td className="py-3 px-4 font-semibold text-emerald-600 dark:text-emerald-400">
                      Silencieuses en 1 clic + Retour arrière instantané (Btrfs)
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold">Respect de la vie privée</td>
                    <td className="py-3 px-4 text-rose-500">Publicités menu Démarrer & Recall</td>
                    <td className="py-3 px-4 text-slate-500">100% Privé</td>
                    <td className="py-3 px-4 font-semibold text-emerald-600 dark:text-emerald-400">
                      Zéro publicité · Zéro compte cloud obligatoire
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
