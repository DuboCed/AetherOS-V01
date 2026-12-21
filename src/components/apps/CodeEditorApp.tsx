import React, { useState, useEffect } from 'react';
import {
  Save,
  FileCode,
  Check,
  Play,
  Search,
  GitBranch,
  Blocks,
  Bug,
  Terminal,
  Sparkles,
} from 'lucide-react';
import { VfsNode } from '../../types/os';
import { AppBrandIcon } from '../BrandIcons';

interface CodeEditorAppProps {
  activeFile: VfsNode | null;
  vfs: VfsNode[];
  onSaveFile: (fileId: string, newContent: string) => void;
  onSelectFile: (file: VfsNode) => void;
  onRunScriptInTerminal: (scriptName: string) => void;
}

export const CodeEditorApp: React.FC<CodeEditorAppProps> = ({
  activeFile,
  vfs,
  onSaveFile,
  onSelectFile,
  onRunScriptInTerminal,
}) => {
  const editableFiles = vfs.filter((n) => n.type === 'file');
  const current = activeFile || editableFiles[0] || null;
  const [content, setContent] = useState<string>(current?.content || '');
  const [savedNotice, setSavedNotice] = useState<boolean>(false);
  const [sidebarTab, setSidebarTab] = useState<'explorer' | 'git' | 'extensions'>('explorer');

  useEffect(() => {
    if (current) {
      setContent(current.content || '');
    }
  }, [current?.id]);

  const handleSave = () => {
    if (!current) return;
    onSaveFile(current.id, content);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const linesCount = Math.max(1, content.split('\n').length);

  return (
    <div className="flex flex-col h-full bg-[#1e1e1e] text-slate-200 select-none">
      {/* Main VS Code Workbench */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left VS Code Activity Bar */}
        <div className="w-12 bg-[#181818] border-r border-slate-800 flex flex-col items-center py-3 justify-between shrink-0">
          <div className="space-y-3 flex flex-col items-center">
            <AppBrandIcon appId="editor" size="sm" />
            <button
              onClick={() => setSidebarTab('explorer')}
              title="Explorateur VFS (/home & C:\)"
              className={`p-2 rounded-lg transition-colors ${
                sidebarTab === 'explorer'
                  ? 'text-white bg-sky-600/20 border-l-2 border-sky-400'
                  : 'text-slate-500 hover:text-slate-200'
              }`}
            >
              <FileCode className="w-4 h-4" />
            </button>
            <button
              onClick={() => setSidebarTab('git')}
              title="Contrôle de code source Git & Snapshots Btrfs"
              className={`p-2 rounded-lg transition-colors ${
                sidebarTab === 'git'
                  ? 'text-white bg-sky-600/20 border-l-2 border-sky-400'
                  : 'text-slate-500 hover:text-slate-200'
              }`}
            >
              <GitBranch className="w-4 h-4" />
            </button>
            <button
              onClick={() => setSidebarTab('extensions')}
              title="Extensions Hybrides Linux + Windows"
              className={`p-2 rounded-lg transition-colors ${
                sidebarTab === 'extensions'
                  ? 'text-white bg-sky-600/20 border-l-2 border-sky-400'
                  : 'text-slate-500 hover:text-slate-200'
              }`}
            >
              <Blocks className="w-4 h-4" />
            </button>
          </div>

          <div className="text-[10px] font-mono text-sky-400">VS</div>
        </div>

        {/* Side Panel (Explorer / Git / Extensions) */}
        <aside className="w-56 border-r border-slate-800 bg-[#252526] p-3 flex flex-col justify-between overflow-y-auto">
          {sidebarTab === 'explorer' && (
            <div className="space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 mb-2">
                Explorateur Visual Studio Code
              </div>
              {editableFiles.map((file) => {
                const isSelected = current?.id === file.id;
                return (
                  <button
                    key={file.id}
                    onClick={() => onSelectFile(file)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs flex items-center justify-between gap-2 transition-colors ${
                      isSelected
                        ? 'bg-[#37373d] text-sky-400 font-semibold'
                        : 'text-slate-300 hover:bg-[#2a2d2e]'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <FileCode className="w-3.5 h-3.5 shrink-0 text-sky-400" />
                      <span className="truncate">{file.name}</span>
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 uppercase">
                      {file.extension || 'txt'}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {sidebarTab === 'git' && (
            <div className="space-y-2.5 text-xs">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Git &amp; Snapshots Btrfs
              </div>
              <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 space-y-1">
                <div className="font-semibold text-emerald-400">Branche : main (Synchronisée)</div>
                <div className="text-[11px] text-slate-400">
                  Sous-volume Btrfs @home lié à Git &amp; WSL/POSIX sans latence.
                </div>
              </div>
            </div>
          )}

          {sidebarTab === 'extensions' && (
            <div className="space-y-2 text-xs">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Extensions Préinstallées
              </div>
              {[
                { name: 'C/C++ & Win32 GDB/LLDB', desc: 'Débogage hybride ELF & .exe' },
                { name: 'PowerShell & Bash Unified', desc: 'Autocomplétion CLI double monde' },
                { name: 'Rust & Vulkan Shader Tools', desc: 'Support GLSL / HLSL DirectX 12' },
              ].map((ext, i) => (
                <div key={i} className="p-2 rounded-lg bg-slate-900/70 border border-slate-800">
                  <div className="font-semibold text-sky-400">{ext.name}</div>
                  <div className="text-[11px] text-slate-400">{ext.desc}</div>
                </div>
              ))}
            </div>
          )}

          {current && (
            <div className="p-2.5 rounded-lg bg-[#1e1e1e] border border-slate-800 text-[11px] space-y-1 text-slate-400 mt-3">
              <div className="font-semibold text-slate-200">Chemins Btrfs Unifiés</div>
              <div className="font-mono truncate text-emerald-400" title={current.linuxPath}>
                {current.linuxPath}
              </div>
              <div className="font-mono truncate text-amber-400" title={current.winPath}>
                {current.winPath}
              </div>
            </div>
          )}
        </aside>

        {/* Main Code Editor Area */}
        <div className="flex-1 flex flex-col bg-[#1e1e1e]">
          {current ? (
            <>
              {/* VS Code Tab Bar & Action Buttons */}
              <div className="flex items-center justify-between px-3 py-1.5 border-b border-slate-800 bg-[#252526]">
                <div className="flex items-center gap-2">
                  <div className="px-3 py-1 rounded-t-md bg-[#1e1e1e] border-t-2 border-sky-500 text-xs font-semibold text-white flex items-center gap-2">
                    <FileCode className="w-3.5 h-3.5 text-sky-400" />
                    <span>{current.name}</span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">
                    {current.subsystem} · {current.permissions}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onRunScriptInTerminal(current.name)}
                    className="px-2.5 py-1 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white rounded flex items-center gap-1 transition-colors"
                  >
                    <Play className="w-3 h-3" />
                    <span>Exécuter (CMD/Bash)</span>
                  </button>
                  <button
                    onClick={handleSave}
                    className="px-3 py-1 text-xs font-medium bg-[#007acc] hover:bg-sky-500 text-white rounded flex items-center gap-1.5 transition-colors"
                  >
                    {savedNotice ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                    <span>{savedNotice ? 'Enregistré (Ctrl+S)' : 'Enregistrer'}</span>
                  </button>
                </div>
              </div>

              {/* Editor Gutter + Textarea */}
              <div className="flex-1 flex overflow-hidden">
                <div className="w-11 py-4 bg-[#1e1e1e] border-r border-slate-800/80 text-right pr-2.5 font-mono text-xs text-slate-600 select-none overflow-hidden">
                  {Array.from({ length: Math.min(35, linesCount + 4) }).map((_, idx) => (
                    <div key={idx} className="leading-relaxed">
                      {idx + 1}
                    </div>
                  ))}
                </div>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  spellCheck={false}
                  className="flex-1 w-full p-4 bg-[#1e1e1e] text-slate-100 font-mono text-xs leading-relaxed focus:outline-none resize-none select-text"
                />
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-xs text-slate-500">
              Sélectionnez un fichier dans l’Explorateur Visual Studio Code.
            </div>
          )}
        </div>
      </div>

      {/* Authentic VS Code Blue Bottom Status Bar */}
      <div className="h-6 px-3 bg-[#007acc] text-white text-[11px] font-mono flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 font-semibold">
            <GitBranch className="w-3 h-3" /> main*
          </span>
          <span>0 erreur · 0 avertissement</span>
          <span className="hidden sm:inline">Pont Hybride : Linux 6.12 + Win32 SDK</span>
        </div>
        <div className="flex items-center gap-3">
          <span>Lignes : {linesCount}</span>
          <span>UTF-8</span>
          <span>Btrfs CoW</span>
        </div>
      </div>
    </div>
  );
};
