import React, { useState } from 'react';
import {
  Mail,
  Send,
  Calendar,
  Users,
  Search,
  Plus,
  Star,
  Paperclip,
  ShieldCheck,
  Trash2,
  Reply,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { AppBrandIcon } from '../BrandIcons';

interface EmailItem {
  id: string;
  sender: string;
  senderEmail: string;
  subject: string;
  preview: string;
  body: string;
  time: string;
  folder: 'inbox' | 'sent' | 'calendar';
  unread?: boolean;
  starred?: boolean;
  attachment?: string;
}

interface OutlookAppProps {
  onNotify: (msg: string) => void;
}

export const OutlookApp: React.FC<OutlookAppProps> = ({ onNotify }) => {
  const [activeFolder, setActiveFolder] = useState<'inbox' | 'sent' | 'calendar' | 'contacts'>('inbox');
  const [searchQuery, setSearchQuery] = useState('');
  const [composing, setComposing] = useState(false);
  const [toField, setToField] = useState('equipe-studio@outlook.com');
  const [subjectField, setSubjectField] = useState('');
  const [bodyField, setBodyField] = useState('');

  const [emails, setEmails] = useState<EmailItem[]>([
    {
      id: 'mail-1',
      sender: 'Microsoft Outlook & Exchange Bridge',
      senderEmail: 'security@outlook.aetheros.local',
      subject: 'Compte Outlook synchronisé en mode Zéro-Télémétrie (Btrfs Chiffré)',
      preview: 'Vos boîtes Exchange, Outlook.com et Gmail sont connectées localement...',
      body: `Bonjour Cédric,

Votre client Microsoft Outlook Natif est désormais actif sur AetherOS 24.11.

• Synchronisation Exchange ActiveSync, IMAP/SMTP et OAuth2 opérationnelle
• Cache hors-ligne stocké sur votre sous-volume Btrfs @home (compression zstd:3)
• Filtre anti-hameçonnage Aether Defender intégré aux pièces jointes (.exe, .pdf, .docx)
• Zéro pistage publicitaire : toutes vos correspondances restent 100% privées sur votre PC.`,
      time: '11:20',
      folder: 'inbox',
      unread: false,
      starred: true,
      attachment: 'Certificat_Chiffrement_Outlook_Aether.pem',
    },
    {
      id: 'mail-2',
      sender: 'Équipe Production 3D & Animation',
      senderEmail: 'studio@animation-production.fr',
      subject: 'Validation du rendu Blender 4.3 Vulkan + Assets Affinity Designer',
      preview: 'Les scènes compilées sous AetherOS sont 19% plus rapides que sur nos anciennes stations...',
      body: `Salut Cédric,

Nous avons testé l'image ISO AetherOS 24.11 sur les stations de travail du studio :
1. Les scènes Blender 4.3 avec rendu Cycles Vulkan/OptiX gagnent près de 20% sur le temps de calcul par frame.
2. Les fichiers Affinity Designer (.afdesign) et Photoshop (.psd) s'ouvrent instantanément depuis /home/cedric/Images (C:\\Users\\cedric\\Pictures).

On valide le déploiement sur l'ensemble des machines dès cette semaine !`,
      time: '09:45',
      folder: 'inbox',
      unread: true,
      starred: true,
      attachment: 'Benchmark_Studio_Blender_DX12.xlsx',
    },
    {
      id: 'mail-3',
      sender: 'Aether Hardware & CrystalDisk Alertes',
      senderEmail: 'smart-daemon@aetheros.local',
      subject: 'Rapport S.M.A.R.T. Hebdomadaire : SSD NVMe Samsung 990 PRO à 99% (34 °C)',
      preview: 'Commandes TRIM exécutées avec succès sur les sous-volumes Btrfs...',
      body: `Rapport automatique CrystalDiskInfo & HWiNFO64 :

• Disque principal C:\\ (/home/cedric) : Santé CORRECTE (99 %), Température 34 °C
• Fonction TRIM NVMe automatique : 14,8 Gio nettoyés sans usure NAND
• Pilote GPU NVIDIA 565.77 Vulkan/DX12 : Stable, 0 erreur WHEA détectée.`,
      time: 'Hier',
      folder: 'inbox',
      unread: false,
    },
    {
      id: 'mail-4',
      sender: 'Cédric (CED.D.animation@gmail.com)',
      senderEmail: 'CED.D.animation@gmail.com',
      subject: 'Envoi de la configuration ISO AetherOS 24.11 DualCore',
      preview: 'Voici le manifeste TOML et le script de compilation ISO hybride...',
      body: `Bonjour,

Veuillez trouver ci-joint la spécification complète de notre système d'exploitation hybride Windows + Linux avec Brave, Outlook, Visual Studio Code, CrystalDiskInfo et HWiNFO64 pré-intégrés.`,
      time: 'Hier',
      folder: 'sent',
      unread: false,
    },
  ]);

  const [selectedId, setSelectedId] = useState<string>('mail-1');

  const visibleEmails = emails.filter(
    (e) =>
      (activeFolder === 'inbox' || activeFolder === 'sent' ? e.folder === activeFolder : true) &&
      (!searchQuery.trim() ||
        e.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.sender.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const selectedMail =
    visibleEmails.find((e) => e.id === selectedId) || visibleEmails[0] || null;

  const handleSendMail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectField.trim()) return;
    const newMail: EmailItem = {
      id: `mail-${Date.now()}`,
      sender: 'Cédric (CED.D.animation@gmail.com)',
      senderEmail: 'CED.D.animation@gmail.com',
      subject: subjectField.trim(),
      preview: bodyField.slice(0, 80) || 'Message envoyé depuis Outlook AetherOS',
      body: bodyField || 'Message envoyé depuis Microsoft Outlook (AetherOS Hybrid Edition).',
      time: 'À l’instant',
      folder: 'sent',
    };
    setEmails((prev) => [newMail, ...prev]);
    setComposing(false);
    setSubjectField('');
    setBodyField('');
    setActiveFolder('sent');
    setSelectedId(newMail.id);
    onNotify(`E-mail envoyé à ${toField} via Microsoft Outlook.`);
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 select-none">
      {/* Top Outlook Ribbon Header */}
      <div className="flex items-center justify-between gap-4 px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-sky-700 text-white">
        <div className="flex items-center gap-2.5">
          <AppBrandIcon appId="outlook" size="sm" />
          <div>
            <div className="text-xs font-bold tracking-tight flex items-center gap-2">
              <span>Microsoft Outlook</span>
              <span className="text-[10px] font-mono bg-white/15 px-2 py-0.5 rounded">
                CED.D.animation@gmail.com · Exchange / IMAP
              </span>
            </div>
          </div>
        </div>

        <div className="relative flex-1 max-w-md">
          <Search className="w-3.5 h-3.5 text-sky-200 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher dans les courriers, contacts et pièces jointes..."
            className="w-full pl-8 pr-3 py-1 text-xs rounded-lg bg-sky-800/80 border border-sky-500/40 text-white placeholder-sky-200/80 focus:outline-none focus:bg-sky-900"
          />
        </div>

        <button
          onClick={() => setComposing(true)}
          className="px-3 py-1.5 rounded-lg bg-white text-sky-700 hover:bg-sky-50 font-semibold text-xs flex items-center gap-1.5 shadow-xs transition-colors shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Nouveau courrier</span>
        </button>
      </div>

      {/* Main Content Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Navigation Sidebar */}
        <aside className="w-48 border-r border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/70 p-3 flex flex-col justify-between">
          <div className="space-y-1">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 px-2 mb-1.5">
              Dossiers Outlook
            </div>
            <button
              onClick={() => {
                setActiveFolder('inbox');
                setComposing(false);
              }}
              className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-medium transition-colors ${
                activeFolder === 'inbox'
                  ? 'bg-sky-600 text-white font-semibold'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/60'
              }`}
            >
              <span className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5" />
                <span>Boîte de réception</span>
              </span>
              <span className="text-[11px] font-mono">
                {emails.filter((e) => e.folder === 'inbox').length}
              </span>
            </button>

            <button
              onClick={() => {
                setActiveFolder('sent');
                setComposing(false);
              }}
              className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-medium transition-colors ${
                activeFolder === 'sent'
                  ? 'bg-sky-600 text-white font-semibold'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/60'
              }`}
            >
              <span className="flex items-center gap-2">
                <Send className="w-3.5 h-3.5" />
                <span>Éléments envoyés</span>
              </span>
              <span className="text-[11px] font-mono">
                {emails.filter((e) => e.folder === 'sent').length}
              </span>
            </button>

            <button
              onClick={() => {
                setActiveFolder('calendar');
                setComposing(false);
              }}
              className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs font-medium transition-colors ${
                activeFolder === 'calendar'
                  ? 'bg-sky-600 text-white font-semibold'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/60'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Calendrier & Réunions</span>
            </button>

            <button
              onClick={() => {
                setActiveFolder('contacts');
                setComposing(false);
              }}
              className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs font-medium transition-colors ${
                activeFolder === 'contacts'
                  ? 'bg-sky-600 text-white font-semibold'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/60'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Contacts Unifiés</span>
            </button>
          </div>

          <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-[11px] space-y-1">
            <div className="flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>Protection Defender Mail</span>
            </div>
            <p className="text-slate-500 dark:text-slate-400 leading-snug">
              Pièces jointes vérifiées en sandbox. Cache stocké sur Btrfs @home.
            </p>
          </div>
        </aside>

        {/* Middle & Right Panes */}
        {activeFolder === 'calendar' ? (
          <div className="flex-1 p-5 overflow-y-auto space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold">Calendrier Outlook — Semaine du 24 Novembre 2026</h3>
                <p className="text-xs text-slate-500">Synchronisé avec votre horloge système AetherOS</p>
              </div>
              <button
                onClick={() => onNotify('Rappel d’événement Outlook ajouté au système.')}
                className="px-3 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-semibold"
              >
                + Nouvel événement
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                {
                  time: 'Aujourd’hui · 14:00 - 15:30',
                  title: 'Revue Rendu 3D Blender Vulkan & DirectX 12',
                  room: 'Salle Studio / Discord PipeWire',
                },
                {
                  time: 'Demain · 10:00 - 11:00',
                  title: 'Déploiement Image ISO AetherOS 24.11 sur 15 PC',
                  room: 'Parc Informatique Hybride',
                },
                {
                  time: 'Vendredi · 16:00 - 17:00',
                  title: 'Audit Sécurité Aether Defender & Snapshots Btrfs',
                  room: 'Console Système',
                },
              ].map((ev, i) => (
                <div
                  key={i}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 space-y-1.5"
                >
                  <div className="flex items-center gap-1.5 text-xs font-mono text-sky-500">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{ev.time}</span>
                  </div>
                  <div className="text-xs font-bold">{ev.title}</div>
                  <div className="text-[11px] text-slate-500">{ev.room}</div>
                </div>
              ))}
            </div>
          </div>
        ) : activeFolder === 'contacts' ? (
          <div className="flex-1 p-5 overflow-y-auto space-y-4">
            <h3 className="text-sm font-bold">Carnet d’Adresses Outlook ({3} contacts vérifiés)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { name: 'Cédric Animation', email: 'CED.D.animation@gmail.com', role: 'Architecte AetherOS & 3D' },
                { name: 'Studio Production', email: 'studio@animation-production.fr', role: 'Équipe Blender & Affinity' },
                { name: 'Support Noyau Hybride', email: 'kernel@aetheros.org', role: 'Mainteneurs Linux 6.12 & Proton' },
              ].map((c, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60 space-y-1"
                >
                  <div className="text-xs font-bold">{c.name}</div>
                  <div className="text-xs text-sky-500 font-mono">{c.email}</div>
                  <div className="text-[11px] text-slate-500">{c.role}</div>
                </div>
              ))}
            </div>
          </div>
        ) : composing ? (
          <form onSubmit={handleSendMail} className="flex-1 p-5 flex flex-col gap-3 overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2.5">
              <h3 className="text-sm font-bold">Nouveau message électronique</h3>
              <button
                type="button"
                onClick={() => setComposing(false)}
                className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              >
                Annuler
              </button>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-16 text-slate-500 font-medium">À :</span>
                <input
                  type="text"
                  value={toField}
                  onChange={(e) => setToField(e.target.value)}
                  className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="w-16 text-slate-500 font-medium">Objet :</span>
                <input
                  type="text"
                  value={subjectField}
                  onChange={(e) => setSubjectField(e.target.value)}
                  placeholder="Sujet du message..."
                  className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900"
                  required
                />
              </div>
            </div>
            <textarea
              value={bodyField}
              onChange={(e) => setBodyField(e.target.value)}
              placeholder="Rédigez votre message..."
              className="flex-1 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs leading-relaxed resize-none focus:outline-none"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Envoyer le courrier</span>
              </button>
            </div>
          </form>
        ) : (
          <>
            {/* Message List */}
            <div className="w-72 border-r border-slate-200 dark:border-slate-800 overflow-y-auto divide-y divide-slate-200/70 dark:divide-slate-800/70">
              {visibleEmails.map((mail) => {
                const isSelected = selectedMail?.id === mail.id;
                return (
                  <button
                    key={mail.id}
                    onClick={() => setSelectedId(mail.id)}
                    className={`w-full text-left p-3 transition-colors ${
                      isSelected
                        ? 'bg-sky-500/10 border-l-2 border-l-sky-500'
                        : 'hover:bg-slate-100/70 dark:hover:bg-slate-900/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold truncate">{mail.sender}</span>
                      <span className="text-[10px] text-slate-400 font-mono shrink-0">{mail.time}</span>
                    </div>
                    <div className="text-xs font-medium text-sky-600 dark:text-sky-400 truncate mt-0.5">
                      {mail.subject}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {mail.preview}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Reading Pane */}
            <div className="flex-1 p-5 overflow-y-auto">
              {selectedMail ? (
                <div className="space-y-4">
                  <div className="border-b border-slate-200 dark:border-slate-800 pb-3 space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="text-sm font-bold leading-snug">{selectedMail.subject}</h2>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => {
                            setToField(selectedMail.senderEmail);
                            setSubjectField(`RE: ${selectedMail.subject}`);
                            setComposing(true);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-xs flex items-center gap-1"
                        >
                          <Reply className="w-3.5 h-3.5" />
                          <span>Répondre</span>
                        </button>
                        <button
                          onClick={() => {
                            setEmails((prev) => prev.filter((e) => e.id !== selectedMail.id));
                            onNotify('Message déplacé dans la corbeille Outlook.');
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <div>
                        De : <strong className="text-slate-800 dark:text-slate-200">{selectedMail.sender}</strong>{' '}
                        <span className="font-mono">&lt;{selectedMail.senderEmail}&gt;</span>
                      </div>
                      <span className="font-mono">{selectedMail.time}</span>
                    </div>

                    {selectedMail.attachment && (
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
                        <Paperclip className="w-3.5 h-3.5 text-sky-500" />
                        <span className="font-mono">{selectedMail.attachment}</span>
                        <span className="text-emerald-500 flex items-center gap-1 text-[11px]">
                          <CheckCircle2 className="w-3 h-3" /> Vérifié par Defender
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="text-xs leading-relaxed whitespace-pre-wrap text-slate-700 dark:text-slate-200 select-text">
                    {selectedMail.body}
                  </div>
                </div>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  Sélectionnez un message pour le lire.
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
