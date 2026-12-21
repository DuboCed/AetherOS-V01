import React, { useEffect, useState } from 'react';
import {
  Lock,
  Unlock,
  ShieldCheck,
  User,
  RotateCcw,
  KeyRound,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { UserProfileId } from '../types/os';
import { CdTechLogo } from './CdTechLogo';
import { hashPinSha256 } from '../utils/ollamaClient';

interface LockScreenOverlayProps {
  isLocked: boolean;
  osName: string;
  activeUser: UserProfileId;
  pinHash: string | null;
  isMacCyber: boolean;
  onUnlock: (user: UserProfileId) => void;
  onSetPinHash: (hash: string | null) => void;
  onTriggerUefiReboot: () => void;
}

export const LockScreenOverlay: React.FC<LockScreenOverlayProps> = ({
  isLocked,
  osName,
  activeUser,
  pinHash,
  isMacCyber,
  onUnlock,
  onSetPinHash,
  onTriggerUefiReboot,
}) => {
  const [selectedUser, setSelectedUser] = useState<UserProfileId>(activeUser);
  const [pinInput, setPinInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    setSelectedUser(activeUser);
    setPinInput('');
    setErrorMsg(null);
    setShowResetConfirm(false);
  }, [isLocked, activeUser]);

  useEffect(() => {
    if (!isLocked) return;
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, [isLocked]);

  if (!isLocked) return null;

  const requiresPin = selectedUser === 'cedric' && Boolean(pinHash);
  const timeStr = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  const dateStr = now.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setErrorMsg(null);

    if (!requiresPin) {
      onUnlock(selectedUser);
      return;
    }

    if (pinInput.trim().length < 4) {
      setErrorMsg('Saisissez votre code PIN (4 à 8 chiffres).');
      return;
    }

    setIsVerifying(true);
    try {
      const candidateHash = await hashPinSha256(pinInput);
      if (candidateHash === pinHash) {
        setPinInput('');
        onUnlock(selectedUser);
      } else {
        setErrorMsg('Code PIN incorrect. Réessayez ou basculez en session Invité.');
        setPinInput('');
      }
    } finally {
      setIsVerifying(false);
    }
  };

  const appendDigit = (digit: string) => {
    if (pinInput.length >= 8) return;
    setErrorMsg(null);
    setPinInput((prev) => prev + digit);
  };

  return (
    <div
      className="fixed inset-0 z-[110] flex flex-col items-center justify-between px-6 py-10 text-white select-none overflow-y-auto"
      style={{
        background: isMacCyber
          ? 'radial-gradient(circle at 20% 20%, rgba(0,240,255,0.25), transparent 45%), radial-gradient(circle at 80% 75%, rgba(255,42,109,0.28), transparent 48%), linear-gradient(135deg, rgba(4,12,30,0.92), rgba(17,9,40,0.94), rgba(32,7,36,0.92))'
          : 'radial-gradient(circle at 25% 15%, rgba(0,240,255,0.22), transparent 45%), radial-gradient(circle at 75% 85%, rgba(217,70,239,0.22), transparent 45%), linear-gradient(160deg, rgba(3,8,20,0.94), rgba(10,16,38,0.95))',
        backdropFilter: 'blur(28px) saturate(160%)',
      }}
    >
      {/* Top Clock & Date */}
      <div className="text-center mt-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/8 border border-cyan-400/35 text-[11px] font-mono text-cyan-200 mb-4">
          <Lock className="w-3.5 h-3.5 text-cyan-400" />
          <span>Session Verrouillée · {osName}</span>
        </div>
        <div className="text-6xl sm:text-7xl font-extrabold font-display tracking-tight tabular-nums drop-shadow-[0_0_26px_rgba(0,240,255,0.45)]">
          {timeStr}
        </div>
        <div className="text-sm sm:text-base capitalize text-cyan-100/80 font-medium mt-1">
          {dateStr}
        </div>
      </div>

      {/* Center Auth Card */}
      <div
        className={`w-full max-w-md p-6 border border-cyan-400/35 bg-[#061024]/75 shadow-[0_24px_70px_rgba(0,0,0,0.65),0_0_30px_rgba(0,240,255,0.16)] backdrop-blur-2xl space-y-5 my-6 ${
          isMacCyber ? 'rounded-3xl' : 'rounded-xl'
        }`}
      >
        {/* User Switcher */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedUser('cedric');
              setErrorMsg(null);
              setPinInput('');
            }}
            className={`p-2.5 rounded-lg border text-left flex items-center gap-2.5 transition-all ${
              selectedUser === 'cedric'
                ? 'bg-cyan-500/20 border-cyan-400 text-white shadow-[0_0_16px_rgba(0,240,255,0.25)]'
                : 'bg-white/5 border-white/10 text-slate-300 hover:border-cyan-400/40'
            }`}
          >
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-400 via-indigo-500 to-fuchsia-600 flex items-center justify-center font-bold font-display text-xs shrink-0">
              CD
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold truncate">Cédric</div>
              <div className="text-[10px] font-mono text-cyan-300/80 truncate">Admin · sudo</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedUser('guest');
              setErrorMsg(null);
              setPinInput('');
            }}
            className={`p-2.5 rounded-lg border text-left flex items-center gap-2.5 transition-all ${
              selectedUser === 'guest'
                ? 'bg-fuchsia-500/20 border-fuchsia-400 text-white shadow-[0_0_16px_rgba(217,70,239,0.25)]'
                : 'bg-white/5 border-white/10 text-slate-300 hover:border-fuchsia-400/40'
            }`}
          >
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-slate-600 to-slate-800 border border-white/20 flex items-center justify-center shrink-0">
              <User className="w-4 h-4 text-fuchsia-300" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold truncate">Invité</div>
              <div className="text-[10px] font-mono text-fuchsia-200/80 truncate">Sandbox Local</div>
            </div>
          </button>
        </div>

        {/* Auth Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {requiresPin ? (
            <>
              <div className="space-y-2">
                <label className="text-[11px] font-mono text-cyan-200 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-cyan-400" />
                    Code PIN chiffré (SHA-256)
                  </span>
                  <span className="text-[10px] opacity-70">{pinInput.length}/8</span>
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  autoFocus
                  maxLength={8}
                  value={pinInput}
                  onChange={(e) => {
                    setErrorMsg(null);
                    setPinInput(e.target.value.replace(/[^0-9]/g, ''));
                  }}
                  placeholder="••••"
                  className="w-full px-4 py-2.5 text-center tracking-[0.55em] text-lg font-mono rounded-lg bg-[#040a18]/90 border border-cyan-400/45 focus:border-cyan-300 focus:outline-none text-white placeholder:text-slate-600"
                />
              </div>

              {/* Compact Cyberpunk Numeric Keypad */}
              <div className="grid grid-cols-3 gap-1.5 max-w-[240px] mx-auto">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => appendDigit(d)}
                    className="py-2 rounded-md bg-white/8 hover:bg-cyan-400/20 border border-white/10 hover:border-cyan-400/50 font-mono text-sm font-bold transition-colors"
                  >
                    {d}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setPinInput('')}
                  className="py-2 rounded-md bg-white/5 hover:bg-rose-500/20 border border-white/10 text-[11px] font-mono text-slate-300"
                >
                  Eff.
                </button>
                <button
                  type="button"
                  onClick={() => appendDigit('0')}
                  className="py-2 rounded-md bg-white/8 hover:bg-cyan-400/20 border border-white/10 hover:border-cyan-400/50 font-mono text-sm font-bold transition-colors"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={() => setPinInput((p) => p.slice(0, -1))}
                  className="py-2 rounded-md bg-white/5 hover:bg-amber-500/20 border border-white/10 text-[11px] font-mono text-slate-300"
                >
                  ⌫
                </button>
              </div>
            </>
          ) : (
            <div className="p-3.5 rounded-lg bg-emerald-500/12 border border-emerald-400/35 text-xs text-emerald-100 flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                {selectedUser === 'guest'
                  ? 'Session Invité Sandbox prête sans mot de passe.'
                  : 'Aucun code PIN défini (configurable dans Paramètres → Sécurité).'}
              </span>
            </div>
          )}

          {errorMsg && (
            <div className="p-2.5 rounded-lg bg-rose-500/18 border border-rose-400/45 text-rose-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isVerifying}
            className="w-full py-2.5 rounded-lg bg-gradient-to-r from-[#00f0ff] via-indigo-500 to-[#ff2a6d] hover:brightness-110 text-white font-bold font-display tracking-wide text-sm flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(0,240,255,0.38)] transition-all disabled:opacity-60"
          >
            <Unlock className="w-4 h-4" />
            <span>
              {isVerifying
                ? 'Vérification SHA-256...'
                : selectedUser === 'guest'
                  ? 'Ouvrir la session Invité'
                  : 'Déverrouiller la session'}
            </span>
          </button>
        </form>

        {/* Safe Escape Hatch for Forgotten PIN */}
        {requiresPin && (
          <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px]">
            {!showResetConfirm ? (
              <button
                type="button"
                onClick={() => setShowResetConfirm(true)}
                className="text-slate-400 hover:text-cyan-300 transition-colors"
              >
                Code PIN oublié ?
              </button>
            ) : (
              <div className="flex items-center gap-2 w-full justify-between">
                <span className="text-amber-300">Supprimer le PIN local ?</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onSetPinHash(null);
                      setShowResetConfirm(false);
                      setErrorMsg(null);
                    }}
                    className="px-2 py-0.5 rounded bg-amber-500 text-slate-950 font-bold"
                  >
                    Confirmer
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowResetConfirm(false)}
                    className="px-2 py-0.5 rounded bg-white/10 text-slate-200"
                  >
                    Annuler
                  </button>
                </div>
              </div>
            )}
            <span className="font-mono text-slate-400">Alt+Shift+L</span>
          </div>
        )}
      </div>

      {/* Bottom Branding & UEFI Reboot */}
      <div className="w-full max-w-2xl flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
        <div className="flex items-center gap-2.5">
          <CdTechLogo className="w-7 h-7 shrink-0" />
          <div>
            <div className="font-bold font-display text-white">AetherOS propulsé par CD-Tech</div>
            <div className="text-[10px] font-mono text-cyan-300/80 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-400" />
              <span>Chiffrement local Web Crypto · Zéro Télémétrie</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onUnlock(selectedUser);
            onTriggerUefiReboot();
          }}
          className="px-3 py-1.5 rounded-md bg-white/8 hover:bg-white/15 border border-white/15 text-xs font-semibold flex items-center gap-1.5 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
          <span>Redémarrer UEFI</span>
        </button>
      </div>
    </div>
  );
};
