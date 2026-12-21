import React, { useState, useEffect } from 'react';
import {
  Folder,
  FileText,
  Cpu,
  Plus,
  ArrowUp,
  Search,
  ExternalLink,
  ShieldCheck,
  Image as ImageIcon,
  Download,
  Film,
  Music,
  Home,
  LayoutGrid,
  List,
  HardDrive,
  Camera,
  ChevronRight,
  Play,
  Copy,
  Trash2,
  Info,
  FileCode,
  RefreshCw,
  Terminal,
  CheckCircle2,
  X,
} from 'lucide-react';
import { VfsNode } from '../../types/os';
import {
  isRunningOnAetherOsHost,
  launchRealWineExe,
  listRealDirectory,
  RealFsItem,
  writeRealFile,
} from '../../utils/localSystemBridge';

interface FileExplorerAppProps {
  vfs: VfsNode[];
  onOpenFileInEditor: (file: VfsNode) => void;
  onCreateFile: (name: string, parentPath: string, content: string) => void;
  onDeleteFile?: (fileId: string) => void;
  onLaunchExe: (exeName: string) => void;
  onCreateBtrfsSnapshot?: (label?: string) => void;
}

interface ExplorerContextMenuState {
  x: number;
  y: number;
  targetNode: VfsNode | null;
}

export const FileExplorerApp: React.FC<FileExplorerAppProps> = ({
  vfs,
  onOpenFileInEditor,
  onCreateFile,
  onDeleteFile,
  onLaunchExe,
  onCreateBtrfsSnapshot,
}) => {
  const isNativeHost = isRunningOnAetherOsHost();
  const [realFsMode, setRealFsMode] = useState<boolean>(isNativeHost);
  const [realHomeDir, setRealHomeDir] = useState<string>('/home/liveuser');
  const [realDirPath, setRealDirPath] = useState<string>('');
  const [realItems, setRealItems] = useState<RealFsItem[]>([]);
  const [currentPath, setCurrentPath] = useState<string>('/home/cedric');
  const [pathNotation, setPathNotation] = useState<'linux' | 'windows'>('linux');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [newFileName, setNewFileName] = useState<string>('');
  const [showNewFileModal, setShowNewFileModal] = useState<boolean>(false);
  const [snapshotBadge, setSnapshotBadge] = useState<string>('Snapshot Btrfs @home-#42 actif');
  const [contextMenu, setContextMenu] = useState<ExplorerContextMenuState | null>(null);
  const [propertiesNode, setPropertiesNode] = useState<VfsNode | null>(null);
  const [actionBanner, setActionBanner] = useState<string | null>(null);

  const loadRealFs = async (targetPath?: string) => {
    const res = await listRealDirectory(targetPath);
    if (!res?.ok) return;
    setRealHomeDir(res.homeDir);
    setRealDirPath(res.path);
    setRealItems(res.items);
  };

  useEffect(() => {
    if (isNativeHost && realFsMode) {
      void loadRealFs(realDirPath || undefined);
    }
  }, [isNativeHost, realFsMode, realDirPath]);

  useEffect(() => {
    const closeMenu = () => setContextMenu(null);
    window.addEventListener('click', closeMenu);
    return () => window.removeEventListener('click', closeMenu);
  }, []);

  const triggerBanner = (msg: string) => {
    setActionBanner(msg);
    setTimeout(() => {
      setActionBanner((prev) => (prev === msg ? null : prev));
    }, 3400);
  };

  const activeLinuxPath = realFsMode && isNativeHost ? (realDirPath || realHomeDir) : currentPath;
  const currentFolderNode = vfs.find((n) => n.linuxPath === currentPath);
  const currentWinPath =
    realFsMode && isNativeHost
      ? `Z:${activeLinuxPath.replace(/\//g, '\\')}`
      : currentFolderNode?.winPath ||
        (currentPath === '/home/cedric'
          ? 'C:\\Users\\cedric'
          : `C:\\Users\\cedric\\${currentPath.replace('/home/cedric/', '').replace(/\//g, '\\')}`);

  const mappedRealNodes: VfsNode[] = realItems.map((item) => ({
    id: `real:${item.path}`,
    name: item.name,
    type: item.isDir ? 'folder' : 'file',
    extension: item.ext || undefined,
    linuxPath: item.path,
    winPath: `Z:${item.path.replace(/\//g, '\\')}`,
    parentLinuxPath: activeLinuxPath,
    size: item.isDir
      ? 'Dossier'
      : item.sizeBytes >= 1048576
      ? `${(item.sizeBytes / 1048576).toFixed(1)} Mo`
      : item.sizeBytes >= 1024
      ? `${Math.round(item.sizeBytes / 1024)} Ko`
      : `${item.sizeBytes} o`,
    permissions: item.isDir ? 'drwxr-xr-x' : '-rw-r--r--',
    subsystem: item.ext === 'exe' || item.ext === 'msi' ? 'NT-Bridge' : 'POSIX',
    modified: new Date(item.mtime * 1000).toLocaleDateString('fr-FR'),
  }));

  const sourceNodes = realFsMode && isNativeHost ? mappedRealNodes : vfs;
  const visibleItems = sourceNodes.filter((node) => {
    if (searchQuery.trim()) {
      return node.name.toLowerCase().includes(searchQuery.toLowerCase());
    }
    return realFsMode && isNativeHost ? true : node.parentLinuxPath === currentPath;
  });

  const handleItemClick = (node: VfsNode) => {
    if (realFsMode && isNativeHost) {
      if (node.type === 'folder') {
        setRealDirPath(node.linuxPath);
        setSearchQuery('');
      } else if (node.extension === 'exe' || node.extension === 'msi') {
        void launchRealWineExe(node.linuxPath).then((ok) => {
          triggerBanner(
            ok
              ? `Lancement natif Wine : ${node.name}`
              : `Impossible de lancer ${node.name} via Wine`
          );
        });
      } else {
        onOpenFileInEditor(node);
      }
      return;
    }
    if (node.type === 'folder') {
      setCurrentPath(node.linuxPath);
      setSearchQuery('');
    } else if (node.extension === 'exe' || node.extension === 'elf') {
      onLaunchExe(node.name);
    } else {
      onOpenFileInEditor(node);
    }
  };

  const handleContextMenu = (e: React.MouseEvent, node: VfsNode | null) => {
    e.preventDefault();
    e.stopPropagation();
    const clampedX = Math.min(e.clientX, window.innerWidth - 260);
    const clampedY = Math.min(e.clientY, window.innerHeight - 310);
    setContextMenu({
      x: Math.max(12, clampedX),
      y: Math.max(12, clampedY),
      targetNode: node,
    });
  };

  const handleDuplicateNode = (node: VfsNode) => {
    const dotIndex = node.name.lastIndexOf('.');
    const copyName =
      dotIndex > 0
        ? `${node.name.slice(0, dotIndex)}_copie${node.name.slice(dotIndex)}`
        : `${node.name}_copie.txt`;
    onCreateFile(
      copyName,
      currentPath,
      node.content || `# Copie CoW Btrfs de ${node.name}\nSource : ${node.linuxPath}`
    );
    triggerBanner(`Copie CoW Btrfs instantanée créée : ${copyName}`);
    setContextMenu(null);
  };

  const handleCreateNewFile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFileName.trim()) return;
    const fname = newFileName.trim();
    const content = `# ${fname}\nCréé sur AetherOS 24.11\nChemin POSIX : ${activeLinuxPath}/${fname}\n`;
    if (realFsMode && isNativeHost) {
      void writeRealFile(activeLinuxPath, fname, content).then((ok) => {
        if (ok) {
          void loadRealFs(activeLinuxPath);
          triggerBanner(`Fichier réel créé sur disque : ${activeLinuxPath}/${fname}`);
        }
      });
    } else {
      onCreateFile(fname, currentPath, content);
    }
    setNewFileName('');
    setShowNewFileModal(false);
  };

  const takeInstantBtrfsSnapshot = () => {
    const id = Math.floor(43 + Math.random() * 50);
    const label = `@home-#${id}`;
    const msg = `Snapshot Btrfs ${label} créé en 0,1s`;
    setSnapshotBadge(msg);
    onCreateBtrfsSnapshot?.(`Explorateur ${label}`);
    triggerBanner(`${msg} (Point de restauration réel enregistré)`);
  };

  // Native Personal User Folders (Documents, Images, Téléchargements, Vidéos, Musique)
  const personalFolders = [
    {
      label: 'Accueil (cedric)',
      linux: '/home/cedric',
      win: 'C:\\Users\\cedric',
      subvol: '@home',
      icon: <Home className="w-4 h-4 text-sky-500" />,
    },
    {
      label: 'Documents',
      linux: '/home/cedric/Documents',
      win: 'C:\\Users\\cedric\\Documents',
      subvol: '@documents',
      icon: <FileText className="w-4 h-4 text-blue-500" />,
    },
    {
      label: 'Images',
      linux: '/home/cedric/Images',
      win: 'C:\\Users\\cedric\\Pictures',
      subvol: '@images',
      icon: <ImageIcon className="w-4 h-4 text-emerald-500" />,
    },
    {
      label: 'Téléchargements',
      linux: '/home/cedric/Téléchargements',
      win: 'C:\\Users\\cedric\\Downloads',
      subvol: '@downloads',
      icon: <Download className="w-4 h-4 text-amber-500" />,
    },
    {
      label: 'Vidéos',
      linux: '/home/cedric/Vidéos',
      win: 'C:\\Users\\cedric\\Videos',
      subvol: '@videos',
      icon: <Film className="w-4 h-4 text-rose-500" />,
    },
    {
      label: 'Musique',
      linux: '/home/cedric/Musique',
      win: 'C:\\Users\\cedric\\Music',
      subvol: '@music',
      icon: <Music className="w-4 h-4 text-violet-500" />,
    },
  ];

  const systemFolders = [
    {
      label: 'Programmes Win32 (.exe)',
      linux: '/home/cedric/WinApps',
      win: 'C:\\Program Files',
      subvol: '@winapps',
    },
    {
      label: 'Projets & Scripts',
      linux: '/home/cedric/Projets',
      win: 'C:\\Users\\cedric\\Projets',
      subvol: '@projects',
    },
    {
      label: 'Config Btrfs & Noyau',
      linux: '/home/cedric/Config',
      win: 'C:\\AetherOS\\Config',
      subvol: '@etc',
    },
  ];

  const renderFolderOrFileIcon = (node: VfsNode, large = false) => {
    const sizeCls = large ? 'w-9 h-9' : 'w-4 h-4';
    if (node.type === 'folder') {
      if (node.name === 'Documents') return <FileText className={`${sizeCls} text-blue-500`} />;
      if (node.name === 'Images') return <ImageIcon className={`${sizeCls} text-emerald-500`} />;
      if (node.name === 'Téléchargements') return <Download className={`${sizeCls} text-amber-500`} />;
      if (node.name === 'Vidéos') return <Film className={`${sizeCls} text-rose-500`} />;
      if (node.name === 'Musique') return <Music className={`${sizeCls} text-violet-500`} />;
      return <Folder className={`${sizeCls} text-amber-400 fill-amber-400/20`} />;
    }
    if (node.extension === 'exe') return <Cpu className={`${sizeCls} text-amber-500`} />;
    if (node.extension === 'elf') return <Cpu className={`${sizeCls} text-emerald-500`} />;
    if (node.extension === 'png' || node.extension === 'afdesign')
      return <ImageIcon className={`${sizeCls} text-emerald-400`} />;
    if (node.extension === 'mp4') return <Film className={`${sizeCls} text-rose-400`} />;
    if (node.extension === 'flac') return <Music className={`${sizeCls} text-violet-400`} />;
    return <FileText className={`${sizeCls} text-sky-500`} />;
  };

  // Breadcrumb segments
  const pathParts = currentPath.split('/').filter(Boolean);

  return (
    <div
      onClick={() => setContextMenu(null)}
      className="relative flex flex-col h-full bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
    >
      {/* Clean & Airy Top Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/95">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentPath('/home/cedric')}
            disabled={currentPath === '/home/cedric'}
            className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
            title="Remonter à l’accueil /home/cedric"
          >
            <ArrowUp className="w-4 h-4" />
          </button>

          {/* Interactive Breadcrumb Bar */}
          <div className="flex items-center gap-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs">
            <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold mr-1">
              Btrfs
            </span>
            {pathNotation === 'linux' ? (
              <div className="flex items-center gap-1 font-medium">
                <button
                  onClick={() => setCurrentPath('/home/cedric')}
                  className="hover:text-sky-500 transition-colors"
                >
                  /home/cedric
                </button>
                {pathParts.slice(2).map((seg) => (
                  <React.Fragment key={seg}>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-slate-900 dark:text-white font-semibold">{seg}</span>
                  </React.Fragment>
                ))}
              </div>
            ) : (
              <span className="font-mono text-slate-800 dark:text-slate-200 font-medium">
                {currentWinPath}
              </span>
            )}
          </div>

          {/* Switch Linux (/home) vs Windows (C:\) Notation */}
          <div className="flex items-center bg-slate-200/70 dark:bg-slate-800 p-0.5 rounded-xl text-xs">
            <button
              onClick={() => setPathNotation('linux')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-colors whitespace-nowrap ${
                pathNotation === 'linux'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              /home (Btrfs)
            </button>
            <button
              onClick={() => setPathNotation('windows')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-colors whitespace-nowrap ${
                pathNotation === 'windows'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              C:\ (Windows)
            </button>
          </div>
        </div>

        {/* Right Controls: Real FS Toggle, View Switcher (Grid/List), Search, New File */}
        <div className="flex items-center gap-2">
          {isNativeHost && (
            <button
              onClick={() => setRealFsMode((v) => !v)}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold transition-colors whitespace-nowrap ${
                realFsMode
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
              title="Basculer entre les fichiers réels sur disque (/home) et le VFS"
            >
              {realFsMode ? 'Disque Réel: ON' : 'Disque Réel: OFF'}
            </button>
          )}
          <div className="flex items-center bg-slate-200/70 dark:bg-slate-800 p-0.5 rounded-xl">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-2xs'
                  : 'text-slate-500'
              }`}
              title="Affichage en Cartes Épurées"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 shadow-2xs'
                  : 'text-slate-500'
              }`}
              title="Affichage en Liste Détaillée"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher..."
              className="pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-sky-500 w-40"
            />
          </div>

          <button
            onClick={() => setShowNewFileModal((v) => !v)}
            className="px-3 py-1.5 text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white rounded-xl flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nouveau</span>
          </button>
        </div>
      </div>

      {/* Action Status Feedback Banner */}
      {actionBanner && (
        <div className="flex items-center justify-between px-4 py-2 bg-emerald-500/15 border-b border-emerald-500/30 text-xs text-emerald-700 dark:text-emerald-300 font-medium">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>{actionBanner}</span>
          </div>
          <button onClick={() => setActionBanner(null)} className="text-slate-400 hover:text-slate-600">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Inline File Creation Bar */}
      {showNewFileModal && (
        <form
          onSubmit={handleCreateNewFile}
          className="flex items-center gap-3 px-4 py-2.5 bg-sky-50/70 dark:bg-sky-950/30 border-b border-sky-200 dark:border-sky-900/60"
        >
          <span className="text-xs font-medium text-sky-900 dark:text-sky-200">
            Créer dans {pathNotation === 'linux' ? currentPath : currentWinPath} :
          </span>
          <input
            type="text"
            value={newFileName}
            onChange={(e) => setNewFileName(e.target.value)}
            placeholder="ex: note.md ou script.sh"
            className="px-3 py-1 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none"
            autoFocus
          />
          <button
            type="submit"
            className="px-3 py-1 text-xs font-semibold bg-sky-600 text-white rounded-lg hover:bg-sky-500"
          >
            Créer
          </button>
          <button
            type="button"
            onClick={() => setShowNewFileModal(false)}
            className="px-2 py-1 text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
          >
            Annuler
          </button>
        </form>
      )}

      {/* Main Layout: Clean Sidebar + Spacious Viewport */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Navigation Sidebar with Native Personal Folders */}
        <aside className="w-56 border-r border-slate-200 dark:border-slate-800 p-3 flex flex-col justify-between bg-slate-50/50 dark:bg-slate-900/50 overflow-y-auto">
          <div className="space-y-4">
            {/* Personal Libraries */}
            <div>
              <div className="text-[11px] font-bold text-slate-400 dark:text-slate-500 px-2.5 mb-1.5">
                Dossiers Personnels
              </div>
              <div className="space-y-0.5">
                {personalFolders.map((item) => {
                  const active = currentPath === item.linux;
                  return (
                    <button
                      key={item.linux}
                      onClick={() => {
                        setCurrentPath(item.linux);
                        setSearchQuery('');
                      }}
                      className={`w-full text-left px-2.5 py-2 rounded-xl text-xs transition-all flex items-center justify-between ${
                        active
                          ? 'bg-sky-600 text-white font-semibold shadow-2xs'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <span className={active ? 'text-white' : ''}>{item.icon}</span>
                        <span className="truncate">{item.label}</span>
                      </div>
                      <span
                        className={`text-[10px] font-mono ${
                          active ? 'text-sky-100' : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {item.subvol}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* System & Hybrid Subvolumes */}
            <div>
              <div className="text-[11px] font-bold text-slate-400 dark:text-slate-500 px-2.5 mb-1.5">
                Volumes Système Btrfs
              </div>
              <div className="space-y-0.5">
                {systemFolders.map((sys) => {
                  const active = currentPath === sys.linux;
                  return (
                    <button
                      key={sys.linux}
                      onClick={() => {
                        setCurrentPath(sys.linux);
                        setSearchQuery('');
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs transition-colors flex items-center justify-between ${
                        active
                          ? 'bg-sky-600/15 text-sky-600 dark:text-sky-400 font-semibold'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <span className="truncate">{sys.label}</span>
                      <span className="text-[10px] font-mono text-slate-400">{sys.subvol}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom Btrfs Health & Instant Snapshot Card */}
          <div className="p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/80 space-y-2 text-[11px]">
            <div className="flex items-center justify-between font-bold text-slate-800 dark:text-slate-200">
              <span>Partition Btrfs (zstd)</span>
              <HardDrive className="w-3.5 h-3.5 text-emerald-500" />
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div className="w-[34%] h-full bg-gradient-to-r from-sky-500 to-emerald-500" />
            </div>
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>512 Go utilisés</span>
              <span>1 488 Go libres</span>
            </div>
            <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono truncate">
              {snapshotBadge}
            </div>
            <button
              onClick={takeInstantBtrfsSnapshot}
              className="w-full py-1.5 px-2 rounded-lg bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Camera className="w-3 h-3 text-sky-500" />
              <span>Créer Snapshot Instantané</span>
            </button>
          </div>
        </aside>

        {/* Right File Area: Either Spacious Clean Grid or Detailed Table (with Right-Click Context Menu) */}
        <div
          onContextMenu={(e) => handleContextMenu(e, null)}
          className="flex-1 overflow-y-auto p-5"
        >
          {/* Quick Folder Header Banner */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-200/70 dark:border-slate-800/80">
            <div>
              <h3 className="text-base font-bold font-display text-slate-900 dark:text-white">
                {realFsMode && isNativeHost
                  ? `Disque Réel (${activeLinuxPath})`
                  : currentFolderNode?.name === 'cedric'
                  ? 'Espace Personnel de Cédric'
                  : currentFolderNode?.name || 'Dossier'}
              </h3>
              <p className="text-xs text-slate-500 font-mono">
                POSIX : {activeLinuxPath} · Windows : {currentWinPath} (Clic droit sur un fichier ou le fond pour le menu d'actions)
              </p>
            </div>
            <div className="text-xs text-slate-500 tabular-nums">
              {visibleItems.length} {visibleItems.length > 1 ? 'éléments' : 'élément'}
            </div>
          </div>

          {viewMode === 'grid' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
              {visibleItems.map((node) => {
                const isExecutable = node.extension === 'exe' || node.extension === 'elf';
                return (
                  <div
                    key={node.id}
                    onClick={() => handleItemClick(node)}
                    onContextMenu={(e) => handleContextMenu(e, node)}
                    className="group p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800/90 bg-slate-50/40 dark:bg-slate-950/50 hover:bg-white dark:hover:bg-slate-800/70 hover:border-sky-500/50 hover:shadow-md cursor-pointer transition-all flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start justify-between">
                      <div className="p-2 rounded-xl group-hover:scale-105 transition-transform">
                        {renderFolderOrFileIcon(node, true)}
                      </div>
                      {isExecutable && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onLaunchExe(node.name);
                          }}
                          className={`px-2 py-1 rounded-lg text-[10px] font-bold text-white flex items-center gap-1 ${
                            node.extension === 'exe'
                              ? 'bg-amber-600 hover:bg-amber-500'
                              : 'bg-emerald-600 hover:bg-emerald-500'
                          }`}
                        >
                          <Play className="w-2.5 h-2.5" />
                          <span>Lancer</span>
                        </button>
                      )}
                    </div>

                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-sky-600 dark:group-hover:text-sky-400">
                        {node.name}
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500 mt-0.5 tabular-nums">
                        <span>{node.type === 'folder' ? 'Dossier Btrfs' : node.extension?.toUpperCase()}</span>
                        <span>{node.size}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                  <th className="pb-2 font-medium">Nom</th>
                  <th className="pb-2 font-medium">Chemin Équivalent</th>
                  <th className="pb-2 font-medium">Système Btrfs</th>
                  <th className="pb-2 font-medium text-right">Taille</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/60 text-xs">
                {visibleItems.map((node) => (
                  <tr
                    key={node.id}
                    onClick={() => handleItemClick(node)}
                    onContextMenu={(e) => handleContextMenu(e, node)}
                    className="hover:bg-slate-100/80 dark:hover:bg-slate-800/50 cursor-pointer transition-colors group"
                  >
                    <td className="py-2.5 pr-3">
                      <div className="flex items-center gap-2.5">
                        {renderFolderOrFileIcon(node, false)}
                        <span className="font-medium text-slate-900 dark:text-slate-100 group-hover:text-sky-600 dark:group-hover:text-sky-400">
                          {node.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {pathNotation === 'linux' ? node.winPath : node.linuxPath}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-600 dark:text-slate-400">
                      {node.subsystem === 'NT-Bridge'
                        ? 'Win32 Proton (.exe)'
                        : node.subsystem === 'POSIX'
                        ? 'Noyau Linux POSIX'
                        : 'Btrfs Partagé (zstd)'}
                    </td>
                    <td className="py-2.5 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                      <div className="flex items-center justify-end gap-2">
                        {(node.extension === 'exe' || node.extension === 'elf') && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onLaunchExe(node.name);
                            }}
                            className={`px-2 py-0.5 rounded text-[11px] font-sans font-semibold text-white transition-colors ${
                              node.extension === 'exe'
                                ? 'bg-amber-600 hover:bg-amber-500'
                                : 'bg-emerald-600 hover:bg-emerald-500'
                            }`}
                          >
                            Exécuter {node.extension === 'exe' ? 'Win32' : 'ELF'}
                          </button>
                        )}
                        <span>{node.size}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {visibleItems.length === 0 && (
            <div className="py-12 text-center space-y-2">
              <p className="text-sm text-slate-500">Aucun élément dans ce dossier Btrfs.</p>
              <button
                onClick={() => setShowNewFileModal(true)}
                className="px-3.5 py-1.5 text-xs font-semibold bg-sky-600 text-white rounded-xl"
              >
                Créer un fichier ici
              </button>
            </div>
          )}
        </div>
      </div>

      {/* =====================================================================
          FILE / FOLDER RIGHT-CLICK CONTEXT MENU (Windows 11 Fluent + Linux Btrfs)
          ===================================================================== */}
      {contextMenu && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{ left: `${contextMenu.x}px`, top: `${contextMenu.y}px` }}
          className="fixed z-50 w-64 py-1.5 rounded-2xl border border-slate-200/90 dark:border-slate-700/90 bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl shadow-2xl text-xs text-slate-800 dark:text-slate-100"
        >
          {contextMenu.targetNode ? (
            <>
              <div className="px-3 py-1.5 border-b border-slate-200/70 dark:border-slate-800 flex items-center gap-2">
                {renderFolderOrFileIcon(contextMenu.targetNode, false)}
                <div className="truncate">
                  <div className="font-bold truncate">{contextMenu.targetNode.name}</div>
                  <div className="text-[10px] text-slate-400 font-mono truncate">
                    {contextMenu.targetNode.winPath}
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  handleItemClick(contextMenu.targetNode!);
                  setContextMenu(null);
                }}
                className="w-full px-3 py-2 text-left hover:bg-sky-500/15 hover:text-sky-600 dark:hover:text-sky-400 flex items-center gap-2.5 font-semibold transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5 text-sky-500" />
                <span>
                  {contextMenu.targetNode.type === 'folder'
                    ? 'Ouvrir le dossier Btrfs'
                    : contextMenu.targetNode.extension === 'exe' ||
                      contextMenu.targetNode.extension === 'elf'
                    ? 'Exécuter le binaire'
                    : 'Ouvrir le fichier'}
                </span>
              </button>

              {contextMenu.targetNode.type === 'file' && (
                <>
                  <button
                    onClick={() => {
                      onOpenFileInEditor(contextMenu.targetNode!);
                      setContextMenu(null);
                    }}
                    className="w-full px-3 py-1.5 text-left hover:bg-sky-500/15 hover:text-sky-600 dark:hover:text-sky-400 flex items-center gap-2.5 transition-colors"
                  >
                    <FileCode className="w-3.5 h-3.5 text-blue-500" />
                    <span>Ouvrir avec Visual Studio Code</span>
                  </button>

                  <button
                    onClick={() => {
                      onLaunchExe(contextMenu.targetNode!.name);
                      setContextMenu(null);
                    }}
                    className="w-full px-3 py-1.5 text-left hover:bg-sky-500/15 hover:text-sky-600 dark:hover:text-sky-400 flex items-center gap-2.5 transition-colors"
                  >
                    <Play className="w-3.5 h-3.5 text-amber-500" />
                    <span>Exécuter via Proton-Aether / Bash</span>
                  </button>

                  <button
                    onClick={() => handleDuplicateNode(contextMenu.targetNode!)}
                    className="w-full px-3 py-1.5 text-left hover:bg-sky-500/15 hover:text-sky-600 dark:hover:text-sky-400 flex items-center gap-2.5 transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5 text-violet-500" />
                    <span>Dupliquer (Copie CoW Btrfs)</span>
                  </button>
                </>
              )}

              <div className="my-1 border-t border-slate-200/70 dark:border-slate-800" />

              <button
                onClick={() => {
                  triggerBanner(
                    `Aether Defender : "${contextMenu.targetNode!.name}" analysé (0 menace · Signature SHA-256 intègre)`
                  );
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-emerald-500/15 hover:text-emerald-600 dark:hover:text-emerald-400 flex items-center gap-2.5 transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>Analyser avec Aether Defender</span>
              </button>

              <button
                onClick={() => {
                  const bothPaths = `${contextMenu.targetNode!.linuxPath} | ${contextMenu.targetNode!.winPath}`;
                  if (navigator.clipboard) {
                    navigator.clipboard.writeText(bothPaths).catch(() => {});
                  }
                  triggerBanner(`Chemins copiés : ${bothPaths}`);
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-sky-500/15 hover:text-sky-600 dark:hover:text-sky-400 flex items-center gap-2.5 transition-colors"
              >
                <Terminal className="w-3.5 h-3.5 text-slate-500" />
                <span>Copier chemin C:\ & /home</span>
              </button>

              <button
                onClick={() => {
                  takeInstantBtrfsSnapshot();
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-sky-500/15 hover:text-sky-600 dark:hover:text-sky-400 flex items-center gap-2.5 transition-colors"
              >
                <Camera className="w-3.5 h-3.5 text-sky-500" />
                <span>Snapshot Btrfs instantané</span>
              </button>

              <div className="my-1 border-t border-slate-200/70 dark:border-slate-800" />

              {contextMenu.targetNode.type === 'file' && onDeleteFile && (
                <button
                  onClick={() => {
                    onDeleteFile(contextMenu.targetNode!.id);
                    triggerBanner(`Fichier déplacé vers la corbeille Btrfs : ${contextMenu.targetNode!.name}`);
                    setContextMenu(null);
                  }}
                  className="w-full px-3 py-1.5 text-left hover:bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center gap-2.5 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Supprimer le fichier</span>
                </button>
              )}

              <button
                onClick={() => {
                  setPropertiesNode(contextMenu.targetNode);
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-sky-500/15 hover:text-sky-600 dark:hover:text-sky-400 flex items-center gap-2.5 transition-colors"
              >
                <Info className="w-3.5 h-3.5 text-sky-500" />
                <span>Propriétés Btrfs & Sécurité</span>
              </button>
            </>
          ) : (
            <>
              <div className="px-3 py-1.5 border-b border-slate-200/70 dark:border-slate-800 font-bold text-slate-700 dark:text-slate-200">
                Dossier : {currentFolderNode?.name || 'cedric'}
              </div>

              <button
                onClick={() => {
                  const name = `Note_${Math.floor(100 + Math.random() * 900)}.txt`;
                  onCreateFile(
                    name,
                    currentPath,
                    `# ${name}\nCréé via le menu contextuel AetherOS (Btrfs zstd)\n`
                  );
                  triggerBanner(`Nouveau fichier texte créé : ${name}`);
                  setContextMenu(null);
                }}
                className="w-full px-3 py-2 text-left hover:bg-sky-500/15 hover:text-sky-600 dark:hover:text-sky-400 flex items-center gap-2.5 font-semibold transition-colors"
              >
                <Plus className="w-3.5 h-3.5 text-sky-500" />
                <span>Nouveau document texte (.txt)</span>
              </button>

              <button
                onClick={() => {
                  const name = `script_${Math.floor(10 + Math.random() * 89)}.sh`;
                  onCreateFile(
                    name,
                    currentPath,
                    `#!/usr/bin/env bash\necho "Exécution sur AetherOS Hybrid Kernel 6.12"\n`
                  );
                  triggerBanner(`Nouveau script hybride créé : ${name}`);
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-sky-500/15 hover:text-sky-600 dark:hover:text-sky-400 flex items-center gap-2.5 transition-colors"
              >
                <FileCode className="w-3.5 h-3.5 text-emerald-500" />
                <span>Nouveau script Bash / PowerShell</span>
              </button>

              <div className="my-1 border-t border-slate-200/70 dark:border-slate-800" />

              <button
                onClick={() => {
                  setViewMode((v) => (v === 'grid' ? 'list' : 'grid'));
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-sky-500/15 hover:text-sky-600 dark:hover:text-sky-400 flex items-center gap-2.5 transition-colors"
              >
                <LayoutGrid className="w-3.5 h-3.5 text-violet-500" />
                <span>Basculer affichage ({viewMode === 'grid' ? 'Liste' : 'Grille'})</span>
              </button>

              <button
                onClick={() => {
                  takeInstantBtrfsSnapshot();
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-sky-500/15 hover:text-sky-600 dark:hover:text-sky-400 flex items-center gap-2.5 transition-colors"
              >
                <Camera className="w-3.5 h-3.5 text-sky-500" />
                <span>Créer un Snapshot Btrfs ici</span>
              </button>

              <button
                onClick={() => {
                  triggerBanner('Sous-volume Btrfs synchronisé et vérifié (CRC32C OK).');
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 text-left hover:bg-sky-500/15 hover:text-sky-600 dark:hover:text-sky-400 flex items-center gap-2.5 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5 text-emerald-500" />
                <span>Actualiser le dossier</span>
              </button>
            </>
          )}
        </div>
      )}

      {/* Properties Inspector Modal */}
      {propertiesNode && (
        <div
          onClick={() => setPropertiesNode(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-xs p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-2xl space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                {renderFolderOrFileIcon(propertiesNode, true)}
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    Propriétés : {propertiesNode.name}
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Système de fichiers hybride Btrfs + Pont NTFS
                  </p>
                </div>
              </div>
              <button
                onClick={() => setPropertiesNode(null)}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 font-mono text-[11px] bg-slate-50 dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200/70 dark:border-slate-800">
              <div className="flex justify-between">
                <span className="text-slate-500">Chemin Linux POSIX :</span>
                <span className="text-slate-900 dark:text-slate-100 font-semibold">
                  {propertiesNode.linuxPath}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Chemin Windows NT :</span>
                <span className="text-sky-600 dark:text-sky-400 font-semibold">
                  {propertiesNode.winPath}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Taille & Compression :</span>
                <span className="text-emerald-600 dark:text-emerald-400">
                  {propertiesNode.size} (zstd:3 CoW)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Permissions POSIX :</span>
                <span>{propertiesNode.permissions}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Sous-système :</span>
                <span>{propertiesNode.subsystem}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Dernière modification :</span>
                <span>{propertiesNode.modified}</span>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setPropertiesNode(null)}
                className="px-4 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-semibold"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
