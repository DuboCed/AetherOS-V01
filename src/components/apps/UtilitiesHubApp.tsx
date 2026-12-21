import React, { useState, useEffect } from 'react';
import {
  Calculator,
  FileText,
  ClipboardList,
  Copy,
  Save,
  Trash2,
  Plus,
  Camera,
} from 'lucide-react';
import { loadPersistedState, savePersistedState } from '../../utils/osStorage';

interface UtilitiesHubAppProps {
  onSaveNoteToVfs: (name: string, parentLinuxPath: string, content: string) => void;
  onNotify: (msg: string) => void;
}

type UtilityTab = 'calc' | 'notes' | 'clipboard';

export const UtilitiesHubApp: React.FC<UtilitiesHubAppProps> = ({
  onSaveNoteToVfs,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<UtilityTab>('calc');

  // Calculator state
  const [calcDisplay, setCalcDisplay] = useState<string>('0');
  const [calcPrev, setCalcPrev] = useState<number | null>(null);
  const [calcOp, setCalcOp] = useState<string | null>(null);
  const [calcResetNext, setCalcResetNext] = useState<boolean>(false);
  const [calcHistory, setCalcHistory] = useState<string[]>(() =>
    loadPersistedState('util_calc_history', [])
  );

  // Quick Notepad state (Persisted)
  const [noteTitle, setNoteTitle] = useState<string>(() =>
    loadPersistedState('util_note_title', 'Notes_Rapides.txt')
  );
  const [noteBody, setNoteBody] = useState<string>(() =>
    loadPersistedState(
      'util_note_body',
      `# Bloc-notes Rapide AetherOS\n\n- Raccourcis utiles :\n  Ctrl + Shift + Echap : Gestionnaire des tâches\n  Ctrl + K : Menu Démarrer & Recherche\n  Alt + Tab : Basculer entre les fenêtres\n  Alt + 1 / 2 / 3 : Changer de Bureau Virtuel\n\nPrêt pour sauvegarder directement dans /home/cedric/Documents.`
    )
  );

  // Clipboard History (Persisted Super+V style)
  const [clipboardItems, setClipboardItems] = useState<{ id: string; text: string; time: string }[]>(
    () =>
      loadPersistedState('util_clipboard', [
        { id: 'cb1', text: 'sudo aether-sync cli', time: '10:58' },
        { id: 'cb2', text: 'PROTON_ENABLE_NVAPI=1 gamemoderun %command%', time: '10:45' },
        { id: 'cb3', text: '/home/cedric/Téléchargements', time: '10:30' },
      ])
  );
  const [newClipText, setNewClipText] = useState<string>('');

  useEffect(() => {
    savePersistedState('util_calc_history', calcHistory);
  }, [calcHistory]);

  useEffect(() => {
    savePersistedState('util_note_title', noteTitle);
  }, [noteTitle]);

  useEffect(() => {
    savePersistedState('util_note_body', noteBody);
  }, [noteBody]);

  useEffect(() => {
    savePersistedState('util_clipboard', clipboardItems);
  }, [clipboardItems]);

  const inputDigit = (digit: string) => {
    if (calcResetNext) {
      setCalcDisplay(digit === '.' ? '0.' : digit);
      setCalcResetNext(false);
      return;
    }
    if (digit === '.' && calcDisplay.includes('.')) return;
    setCalcDisplay(calcDisplay === '0' && digit !== '.' ? digit : calcDisplay + digit);
  };

  const applyOp = (op: string) => {
    const current = parseFloat(calcDisplay);
    if (calcPrev !== null && calcOp && !calcResetNext) {
      const res = compute(calcPrev, current, calcOp);
      setCalcPrev(res);
      setCalcDisplay(String(Number(res.toFixed(8))));
    } else {
      setCalcPrev(current);
    }
    setCalcOp(op);
    setCalcResetNext(true);
  };

  const compute = (a: number, b: number, op: string): number => {
    switch (op) {
      case '+': return a + b;
      case '-': return a - b;
      case '×': return a * b;
      case '÷': return b === 0 ? 0 : a / b;
      default: return b;
    }
  };

  const handleEquals = () => {
    if (calcPrev === null || !calcOp) return;
    const current = parseFloat(calcDisplay);
    const res = compute(calcPrev, current, calcOp);
    const formatted = String(Number(res.toFixed(8)));
    setCalcHistory((prev) => [`${calcPrev} ${calcOp} ${current} = ${formatted}`, ...prev.slice(0, 7)]);
    setCalcDisplay(formatted);
    setCalcPrev(null);
    setCalcOp(null);
    setCalcResetNext(true);
  };

  const handleScientific = (fn: 'sqrt' | 'sq' | 'pct' | 'neg') => {
    const val = parseFloat(calcDisplay);
    let res = val;
    if (fn === 'sqrt') res = val >= 0 ? Math.sqrt(val) : 0;
    if (fn === 'sq') res = val * val;
    if (fn === 'pct') res = val / 100;
    if (fn === 'neg') res = -val;
    setCalcDisplay(String(Number(res.toFixed(8))));
    setCalcResetNext(true);
  };

  const handleClearCalc = () => {
    setCalcDisplay('0');
    setCalcPrev(null);
    setCalcOp(null);
    setCalcResetNext(false);
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    onNotify('Copié dans le presse-papiers système.');
  };

  const handleSaveNote = () => {
    const cleanName = noteTitle.trim() || 'Note_Aether.txt';
    onSaveNoteToVfs(cleanName, '/home/cedric/Documents', noteBody);
  };

  const handleAddClipboard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClipText.trim()) return;
    const now = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    setClipboardItems((prev) => [{ id: `cb-${Date.now()}`, text: newClipText.trim(), time: now }, ...prev]);
    setNewClipText('');
  };

  const handleQuickScreenshot = () => {
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
    onSaveNoteToVfs(
      `Capture_AetherOS_${stamp}.png`,
      '/home/cedric/Images',
      `[Capture d'écran Wayland Spectacle PNG 2560x1440 — Enregistrée à ${stamp}]`
    );
  };

  return (
    <div className="flex flex-col h-full text-slate-900 dark:text-slate-100">
      {/* Top Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-200/60 dark:border-cyan-400/20 bg-white/35 dark:bg-[#050c1d]/45">
        <div className="flex items-center gap-1">
          {[
            { id: 'calc' as const, label: 'Calculatrice', icon: <Calculator className="w-3.5 h-3.5" /> },
            { id: 'notes' as const, label: 'Bloc-notes', icon: <FileText className="w-3.5 h-3.5" /> },
            { id: 'clipboard' as const, label: 'Presse-papiers (Super+V)', icon: <ClipboardList className="w-3.5 h-3.5" /> },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-1.5 rounded-sm text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                activeTab === t.id
                  ? 'bg-cyan-400 text-slate-950 font-bold'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-white/40 dark:hover:bg-cyan-400/15'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        <button
          onClick={handleQuickScreenshot}
          className="px-3 py-1.5 rounded-sm bg-white/50 dark:bg-[#081226]/70 border border-slate-300/60 dark:border-cyan-400/30 hover:border-cyan-400 text-xs font-semibold flex items-center gap-1.5"
        >
          <Camera className="w-3.5 h-3.5 text-cyan-400" />
          <span>Capture d’écran (Spectacle)</span>
        </button>
      </div>

      {/* TAB 1: CALCULATOR */}
      {activeTab === 'calc' && (
        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-4 p-4 overflow-y-auto">
          <div className="md:col-span-7 flex flex-col gap-2.5">
            <div className="p-4 rounded-md bg-[#050b18]/75 border border-cyan-400/35 text-right font-mono">
              <div className="text-[11px] text-cyan-300/75 h-4">
                {calcPrev !== null && calcOp ? `${calcPrev} ${calcOp}` : ''}
              </div>
              <div className="text-3xl font-bold text-white truncate">{calcDisplay}</div>
            </div>

            <div className="grid grid-cols-4 gap-1.5 text-sm font-mono font-bold">
              <button onClick={() => handleScientific('pct')} className="py-2.5 rounded-sm bg-white/40 dark:bg-[#081226]/65 hover:bg-cyan-400/20">%</button>
              <button onClick={() => handleScientific('sq')} className="py-2.5 rounded-sm bg-white/40 dark:bg-[#081226]/65 hover:bg-cyan-400/20">x²</button>
              <button onClick={() => handleScientific('sqrt')} className="py-2.5 rounded-sm bg-white/40 dark:bg-[#081226]/65 hover:bg-cyan-400/20">√x</button>
              <button onClick={handleClearCalc} className="py-2.5 rounded-sm bg-rose-500/25 text-rose-300 hover:bg-rose-500/40">C</button>

              {['7', '8', '9'].map((n) => (
                <button key={n} onClick={() => inputDigit(n)} className="py-3 rounded-sm bg-white/55 dark:bg-[#0c1830]/75 hover:bg-cyan-400/20">{n}</button>
              ))}
              <button onClick={() => applyOp('÷')} className="py-3 rounded-sm bg-cyan-500/20 text-cyan-300 hover:bg-cyan-400 hover:text-slate-950">÷</button>

              {['4', '5', '6'].map((n) => (
                <button key={n} onClick={() => inputDigit(n)} className="py-3 rounded-sm bg-white/55 dark:bg-[#0c1830]/75 hover:bg-cyan-400/20">{n}</button>
              ))}
              <button onClick={() => applyOp('×')} className="py-3 rounded-sm bg-cyan-500/20 text-cyan-300 hover:bg-cyan-400 hover:text-slate-950">×</button>

              {['1', '2', '3'].map((n) => (
                <button key={n} onClick={() => inputDigit(n)} className="py-3 rounded-sm bg-white/55 dark:bg-[#0c1830]/75 hover:bg-cyan-400/20">{n}</button>
              ))}
              <button onClick={() => applyOp('-')} className="py-3 rounded-sm bg-cyan-500/20 text-cyan-300 hover:bg-cyan-400 hover:text-slate-950">−</button>

              <button onClick={() => handleScientific('neg')} className="py-3 rounded-sm bg-white/55 dark:bg-[#0c1830]/75 hover:bg-cyan-400/20">±</button>
              <button onClick={() => inputDigit('0')} className="py-3 rounded-sm bg-white/55 dark:bg-[#0c1830]/75 hover:bg-cyan-400/20">0</button>
              <button onClick={() => inputDigit('.')} className="py-3 rounded-sm bg-white/55 dark:bg-[#0c1830]/75 hover:bg-cyan-400/20">.</button>
              <button onClick={() => applyOp('+')} className="py-3 rounded-sm bg-cyan-500/20 text-cyan-300 hover:bg-cyan-400 hover:text-slate-950">+</button>

              <button onClick={handleEquals} className="col-span-4 py-2.5 rounded-sm bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-extrabold">
                =
              </button>
            </div>
          </div>

          <div className="md:col-span-5 p-3.5 rounded-md border border-slate-200/60 dark:border-cyan-400/20 bg-white/35 dark:bg-[#070f22]/45 flex flex-col">
            <div className="flex items-center justify-between text-xs font-bold mb-2">
              <span>Historique des calculs</span>
              <button
                onClick={() => handleCopyText(calcDisplay)}
                className="text-[11px] text-cyan-400 hover:underline flex items-center gap-1"
              >
                <Copy className="w-3 h-3" /> Copier résultat
              </button>
            </div>
            {calcHistory.length === 0 ? (
              <div className="text-xs text-slate-400 my-auto text-center">Aucun calcul récent.</div>
            ) : (
              <div className="space-y-1.5 text-xs font-mono">
                {calcHistory.map((h, idx) => (
                  <div key={idx} className="p-2 rounded-sm bg-white/40 dark:bg-[#050b18]/60 border border-cyan-400/15">
                    {h}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: QUICK NOTEPAD */}
      {activeTab === 'notes' && (
        <div className="flex-1 flex flex-col p-4 gap-3 overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <input
              type="text"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              className="flex-1 px-3 py-1.5 rounded-sm bg-white/60 dark:bg-[#050b18]/75 border border-slate-300/60 dark:border-cyan-400/30 font-mono"
            />
            <button
              onClick={handleSaveNote}
              className="px-3.5 py-1.5 rounded-sm bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Enregistrer dans Documents</span>
            </button>
          </div>
          <textarea
            value={noteBody}
            onChange={(e) => setNoteBody(e.target.value)}
            className="flex-1 w-full p-3.5 rounded-md bg-white/55 dark:bg-[#050b18]/70 border border-slate-300/60 dark:border-cyan-400/25 font-mono text-xs leading-relaxed focus:outline-none focus:border-cyan-400 resize-none select-text"
          />
        </div>
      )}

      {/* TAB 3: CLIPBOARD HISTORY */}
      {activeTab === 'clipboard' && (
        <div className="flex-1 flex flex-col p-4 gap-3 overflow-y-auto text-xs">
          <form onSubmit={handleAddClipboard} className="flex gap-2">
            <input
              type="text"
              value={newClipText}
              onChange={(e) => setNewClipText(e.target.value)}
              placeholder="Épingler un texte, une commande ou un lien dans le presse-papiers..."
              className="flex-1 px-3 py-1.5 rounded-sm bg-white/60 dark:bg-[#050b18]/75 border border-slate-300/60 dark:border-cyan-400/30"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-sm bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Épingler
            </button>
          </form>

          <div className="space-y-2">
            {clipboardItems.map((clip) => (
              <div
                key={clip.id}
                className="p-3 rounded-sm border border-slate-200/60 dark:border-cyan-400/20 bg-white/40 dark:bg-[#070f22]/45 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="font-mono text-slate-900 dark:text-cyan-50 truncate">{clip.text}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Copié à {clip.time}</div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => handleCopyText(clip.text)}
                    className="px-2.5 py-1 rounded-sm bg-cyan-500/20 text-cyan-300 hover:bg-cyan-400 hover:text-slate-950 font-bold flex items-center gap-1"
                  >
                    <Copy className="w-3 h-3" /> Copier
                  </button>
                  <button
                    onClick={() => setClipboardItems((prev) => prev.filter((c) => c.id !== clip.id))}
                    className="p-1.5 text-slate-400 hover:text-rose-400"
                    title="Supprimer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
