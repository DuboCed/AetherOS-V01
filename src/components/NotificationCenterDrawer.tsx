import React, { useState } from 'react';
import {
  Bell,
  X,
  CheckCheck,
  Trash2,
  ShieldCheck,
  Sparkles,
  HardDrive,
  Info,
  ExternalLink,
} from 'lucide-react';
import { AppId, OSNotification, OSNotificationCategory } from '../types/os';

interface NotificationCenterDrawerProps {
  isOpen: boolean;
  notifications: OSNotification[];
  onClose: () => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
  onMarkOneRead: (id: string) => void;
  onOpenApp: (id: AppId) => void;
}

const CATEGORY_META: Record<
  OSNotificationCategory,
  { label: string; colorClass: string; icon: React.ReactNode; targetApp: AppId }
> = {
  security: {
    label: 'Sécurité Nobara',
    colorClass: 'text-emerald-400 bg-emerald-500/15 border-emerald-400/35',
    icon: <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />,
    targetApp: 'studio',
  },
  lyra: {
    label: 'Lyra IA & Ollama',
    colorClass: 'text-fuchsia-300 bg-fuchsia-500/15 border-fuchsia-400/35',
    icon: <Sparkles className="w-3.5 h-3.5 text-fuchsia-400" />,
    targetApp: 'lyra',
  },
  btrfs: {
    label: 'Snapshots Btrfs',
    colorClass: 'text-cyan-300 bg-cyan-500/15 border-cyan-400/35',
    icon: <HardDrive className="w-3.5 h-3.5 text-cyan-400" />,
    targetApp: 'studio',
  },
  system: {
    label: 'Système',
    colorClass: 'text-sky-300 bg-sky-500/15 border-sky-400/35',
    icon: <Info className="w-3.5 h-3.5 text-sky-400" />,
    targetApp: 'monitor',
  },
};

export const NotificationCenterDrawer: React.FC<NotificationCenterDrawerProps> = ({
  isOpen,
  notifications,
  onClose,
  onMarkAllRead,
  onClearAll,
  onMarkOneRead,
  onOpenApp,
}) => {
  const [filter, setFilter] = useState<'all' | OSNotificationCategory>('all');

  if (!isOpen) return null;

  const unreadCount = notifications.filter((n) => !n.read).length;
  const filtered =
    filter === 'all'
      ? notifications
      : notifications.filter((n) => n.category === filter);

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="fixed bottom-16 right-4 z-50 w-[min(410px,calc(100vw-24px))] max-h-[76vh] flex flex-col rounded-xl border border-slate-200/70 dark:border-cyan-400/40 bg-gradient-to-br from-white/82 via-sky-50/78 to-fuchsia-50/78 dark:from-[#041d34]/84 dark:via-[#140a32]/84 dark:to-[#320729]/84 backdrop-blur-2xl backdrop-saturate-150 shadow-2xl text-slate-900 dark:text-slate-100 overflow-hidden"
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-200/60 dark:border-cyan-400/25 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
          <h3 className="text-xs font-extrabold font-display tracking-wide">
            Centre de Notifications
          </h3>
          {unreadCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500 text-slate-950">
              {unreadCount}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          {unreadCount > 0 && (
            <button
              onClick={onMarkAllRead}
              title="Tout marquer comme lu"
              className="p-1.5 rounded-md hover:bg-cyan-400/15 text-slate-600 dark:text-cyan-300 transition-colors"
            >
              <CheckCheck className="w-3.5 h-3.5" />
            </button>
          )}
          {notifications.length > 0 && (
            <button
              onClick={onClearAll}
              title="Effacer l’historique"
              className="p-1.5 rounded-md hover:bg-rose-500/20 text-slate-600 dark:text-slate-300 hover:text-rose-400 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            onClick={onClose}
            title="Fermer"
            className="p-1.5 rounded-md hover:bg-white/20 text-slate-500 dark:text-slate-300 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="px-3 py-2 border-b border-slate-200/50 dark:border-cyan-400/15 flex items-center gap-1 overflow-x-auto text-[11px]">
        {(
          [
            { id: 'all', label: `Toutes (${notifications.length})` },
            { id: 'security', label: 'Sécurité' },
            { id: 'lyra', label: 'Lyra IA' },
            { id: 'btrfs', label: 'Btrfs' },
            { id: 'system', label: 'Système' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`px-2.5 py-1 rounded-md font-semibold whitespace-nowrap transition-colors ${
              filter === tab.id
                ? 'bg-cyan-500 text-slate-950'
                : 'bg-white/40 dark:bg-white/5 hover:bg-cyan-400/15 text-slate-600 dark:text-slate-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Notification List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {filtered.length === 0 ? (
          <div className="py-10 text-center space-y-2 text-xs text-slate-500 dark:text-slate-400">
            <Bell className="w-7 h-7 mx-auto opacity-40" />
            <div className="font-semibold">Aucune notification dans cette catégorie</div>
            <div className="text-[11px] opacity-80">
              Les alertes Nobara, snapshots Btrfs et actions Lyra apparaîtront ici.
            </div>
          </div>
        ) : (
          filtered.map((item) => {
            const meta = CATEGORY_META[item.category];
            return (
              <div
                key={item.id}
                onClick={() => onMarkOneRead(item.id)}
                className={`p-2.5 rounded-lg border transition-all cursor-pointer ${
                  item.read
                    ? 'bg-white/35 dark:bg-[#071124]/45 border-slate-200/50 dark:border-cyan-400/15 opacity-80'
                    : 'bg-white/70 dark:bg-[#081730]/80 border-cyan-400/45 shadow-[0_0_12px_rgba(0,240,255,0.12)]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    {meta.icon}
                    <span
                      className={`px-1.5 py-0.5 rounded-xs text-[9px] font-mono font-bold border ${meta.colorClass}`}
                    >
                      {meta.label}
                    </span>
                    {!item.read && (
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />
                    )}
                  </div>
                  <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
                    {item.timestamp}
                  </span>
                </div>
                <p className="text-xs text-slate-800 dark:text-slate-100 mt-1.5 leading-snug">
                  {item.message}
                </p>
                <div className="mt-1.5 flex justify-end">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onMarkOneRead(item.id);
                      onOpenApp(meta.targetApp);
                      onClose();
                    }}
                    className="text-[10px] font-mono text-cyan-600 dark:text-cyan-300 hover:underline flex items-center gap-1"
                  >
                    <span>Ouvrir</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
