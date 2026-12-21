import React, { useState } from 'react';
import {
  Gamepad2,
  Cloud,
  Cpu,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Play,
  Terminal,
  Download,
} from 'lucide-react';

interface XboxGamePassAppProps {
  onNotify: (msg: string) => void;
  onOpenIsoBuilder: () => void;
}

const FEATURED_GAMES = [
  {
    title: 'Forza Horizon 5',
    mode: 'Xbox Cloud Gaming (1080p · 60 FPS)',
    category: 'Course · DirectX 12',
    launcher: 'xcloud',
    url: 'https://www.xbox.com/fr-FR/play/games/forza-horizon-5/9NNX1VBB3CD8',
  },
  {
    title: 'Call of Duty: Black Ops 6',
    mode: 'Battle.net (Local Proton-GE) ou Cloud',
    category: 'FPS · Game Pass Ultimate',
    launcher: 'xcloud',
    url: 'https://www.xbox.com/fr-FR/play',
  },
  {
    title: 'Diablo IV',
    mode: 'Battle.net Natif (Wine Staging / DXVK)',
    category: 'Action-RPG · Local PC',
    launcher: 'local',
    cmd: 'lutris lutris:battlenet',
  },
  {
    title: 'Starfield',
    mode: 'Xbox Cloud Gaming · Zéro téléchargement',
    category: 'RPG · Bethesda',
    launcher: 'xcloud',
    url: 'https://www.xbox.com/fr-FR/play/games/starfield/9NCJSXWZTP88',
  },
  {
    title: 'EA Sports FC / Battlefield (EA Play)',
    mode: 'EA App Local (Proton-GE + VKD3D)',
    category: 'EA Play inclus Game Pass',
    launcher: 'local',
    cmd: 'lutris lutris:ea-app',
  },
  {
    title: 'Halo Infinite',
    mode: 'Xbox Cloud Gaming ou Steam Proton',
    category: 'FPS · Multijoueur',
    launcher: 'xcloud',
    url: 'https://www.xbox.com/fr-FR/play/games/halo-infinite-campaign/9NP1P1WFS0LB',
  },
];

export const XboxGamePassApp: React.FC<XboxGamePassAppProps> = ({
  onNotify,
  onOpenIsoBuilder,
}) => {
  const [activeTab, setActiveTab] = useState<'cloud' | 'local' | 'compatibility'>('cloud');
  const [controllerMode, setControllerMode] = useState<'xbox-bt' | 'usb' | 'dualsense'>('xbox-bt');

  const launchExternal = (url: string, label: string) => {
    let safeHref = '';
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== 'https:') return;
      safeHref = parsed.toString();
    } catch {
      return;
    }
    onNotify(`Ouverture de ${label} en mode plein écran Xbox Game Pass...`);
    const link = document.createElement('a');
    link.href = safeHref;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-100">
      {/* Header Banner */}
      <div className="p-5 bg-gradient-to-r from-emerald-950 via-slate-950 to-slate-950 border-b border-emerald-500/25 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-600/30 shrink-0">
            <Gamepad2 className="w-7 h-7 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2 text-[11px] font-semibold text-emerald-400">
              <span>Xbox Game Pass sur AetherOS 24.11 (Noyau Hybride)</span>
              <span aria-hidden="true">·</span>
              <span>Manettes Xbox / PS5 natives</span>
            </div>
            <h2 className="text-lg font-bold font-display text-white">
              Hub Xbox Game Pass — Cloud 60 FPS &amp; Launchers Locaux Proton-GE
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() =>
              launchExternal('https://www.xbox.com/fr-FR/play', 'Xbox Cloud Gaming')
            }
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-600/25 transition-colors"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Lancer Xbox Game Pass (xbox.com/play)</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onOpenIsoBuilder}
            className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-300 border border-sky-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>ISO AetherOS + Xbox Intégré</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="px-5 pt-3 border-b border-slate-800 flex items-center justify-between gap-4 bg-slate-900/60">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setActiveTab('cloud')}
            className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'cloud'
                ? 'border-emerald-400 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Cloud className="w-3.5 h-3.5" />
            <span>Catalogue Game Pass (Cloud &amp; Hybride)</span>
          </button>
          <button
            onClick={() => setActiveTab('local')}
            className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'local'
                ? 'border-emerald-400 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>Launchers Locaux (EA Play · Battle.net · Ubisoft)</span>
          </button>
          <button
            onClick={() => setActiveTab('compatibility')}
            className={`px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'compatibility'
                ? 'border-emerald-400 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Compatibilité Technique &amp; UWP</span>
          </button>
        </div>

        <div className="hidden md:flex items-center gap-1.5 pb-2 text-[11px]">
          <span className="text-slate-400">Manette :</span>
          {(
            [
              { id: 'xbox-bt', label: 'Xbox Bluetooth (xpadneo)' },
              { id: 'usb', label: 'Xbox USB / Dongle (xone)' },
              { id: 'dualsense', label: 'PS5 DualSense' },
            ] as const
          ).map((c) => (
            <button
              key={c.id}
              onClick={() => {
                setControllerMode(c.id);
                onNotify(`Profil manette activé : ${c.label}`);
              }}
              className={`px-2 py-1 rounded-lg border transition-colors ${
                controllerMode === c.id
                  ? 'bg-emerald-600/20 border-emerald-500/50 text-emerald-300 font-semibold'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {activeTab === 'cloud' && (
          <>
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1 max-w-2xl">
                <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  <span>Intégré nativement sur votre ISO AetherOS (`aetheros-xbox.sh`)</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Un raccourci <strong>Xbox Game Pass</strong> est installé automatiquement sur le bureau Live et sur votre SSD. Il lance <strong>Xbox Cloud Gaming</strong> en plein écran natif sans barre de navigateur, avec décodage vidéo matériel GPU (VA-API / NVDEC) et prise en charge immédiate des manettes Xbox &amp; PlayStation.
                </p>
              </div>
              <button
                onClick={() =>
                  launchExternal('https://better-xcloud.github.io/', 'Better xCloud (1080p HQ + Clavier/Souris)')
                }
                className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors"
              >
                <span>Activer Better xCloud (1080p HQ + Clavier/Souris)</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {FEATURED_GAMES.map((game) => (
                <div
                  key={game.title}
                  className="p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40 transition-colors flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-emerald-400">
                        {game.category}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {game.launcher === 'xcloud' ? 'xCloud' : 'Proton-GE'}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-white mt-1">{game.title}</h3>
                    <p className="text-xs text-slate-400 mt-1">{game.mode}</p>
                  </div>

                  {game.launcher === 'xcloud' && game.url ? (
                    <button
                      onClick={() => launchExternal(game.url!, game.title)}
                      className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Jouer maintenant</span>
                    </button>
                  ) : (
                    <button
                      onClick={() =>
                        onNotify(`Commande locale AetherOS prête : ${game.cmd}`)
                      }
                      className="w-full py-2 px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Terminal className="w-3.5 h-3.5" />
                      <span>Lancer via Lutris / Proton-GE</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        {activeTab === 'local' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                name: 'Battle.net (Inclus Game Pass PC)',
                games: 'Diablo IV, Overwatch 2, StarCraft, Crash Bandicoot',
                engine: 'Wine Staging + DXVK / VKD3D (préinstallé AetherOS)',
                cmd: 'lutris lutris:battlenet',
              },
              {
                name: 'EA App / EA Play (Inclus Game Pass)',
                games: 'Star Wars Jedi, Battlefield, Mass Effect, Need for Speed',
                engine: 'Lutris + Proton-GE 9 (fsync / NTSYNC)',
                cmd: 'lutris lutris:ea-app',
              },
              {
                name: 'Ubisoft Connect (Jeux Game Pass)',
                games: 'Assassin’s Creed, Far Cry, Watch Dogs, Immortals',
                engine: 'Lutris + DXVK 2.5 Vulkan',
                cmd: 'lutris lutris:ubisoft-connect',
              },
              {
                name: 'Steam & Heroic Games Launcher',
                games: 'Jeux Xbox Game Studios achetés sur Steam (Halo, Forza, Sea of Thieves)',
                engine: 'Proton Experimental / Proton-GE (préinstallé AetherOS)',
                cmd: 'steam',
              },
            ].map((launcher) => (
              <div
                key={launcher.name}
                className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white">{launcher.name}</h3>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                </div>
                <p className="text-xs text-slate-300">{launcher.games}</p>
                <div className="text-[11px] text-sky-400 font-medium">{launcher.engine}</div>
                <div className="p-2 rounded-lg bg-slate-950 border border-slate-800 font-mono text-[11px] text-emerald-300 flex items-center justify-between">
                  <span>$ {launcher.cmd}</span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(launcher.cmd);
                      onNotify(`Commande copiée : ${launcher.cmd}`);
                    }}
                    className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px]"
                  >
                    Copier
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'compatibility' && (
          <div className="space-y-3.5 text-xs">
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-1.5">
              <div className="font-bold text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>Ce qui fonctionne directement sur AetherOS 24.11 (Noyau Hybride)</span>
              </div>
              <ul className="list-disc pl-5 space-y-1 text-slate-300">
                <li>
                  <strong>Xbox Cloud Gaming (100 % du catalogue Game Pass Ultimate)</strong> : lancé nativement en plein écran via <code>aetheros-xbox.sh</code> avec manettes Xbox Wireless / USB / PS5 et Better xCloud (1080p HQ + clavier/souris).
                </li>
                <li>
                  <strong>Jeux PC Game Pass liés à Battle.net, EA App (EA Play) et Ubisoft Connect</strong> : installés et exécutés localement sur le SSD avec Wine Staging, Proton-GE et DXVK/VKD3D.
                </li>
                <li>
                  <strong>Tous les jeux Steam / GOG / Epic / .exe Windows classiques</strong> : exécution locale directe via Proton-GE + noyau AetherOS <code>fsync</code>/<code>NTSYNC</code>.
                </li>
              </ul>
            </div>

            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-1.5">
              <div className="font-bold text-amber-300 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                <span>Limite technique Microsoft (Application Windows Store UWP / MSIXVC)</span>
              </div>
              <p className="text-slate-300 leading-relaxed">
                L'application officielle <em>Xbox PC (Microsoft Store)</em> télécharge les jeux dans des conteneurs chiffrés <strong>UWP / MSIXVC</strong> protégés par le pilote noyau propriétaire Windows <code>GamingServices</code>. Aucun noyau Linux (Nobara, SteamOS, Ubuntu) ni Wine/Proton ne peut déchiffrer localement ces paquets UWP : pour ces jeux-là en local, il faut passer par <strong>Xbox Cloud Gaming</strong> (intégré ici en 1 clic), par la version <strong>Steam</strong>, ou par un dual-boot / VM Windows 11 avec GPU Passthrough.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
