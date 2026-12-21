import React, { useState, useRef } from 'react';
import {
  Minus,
  X,
  Columns,
  Maximize2,
  LayoutGrid,
  ArrowLeftRight,
} from 'lucide-react';
import { AppId, SnapSide, ThemePresetId, WindowInstance, WindowLayoutMode } from '../types/os';
import { AppBrandIcon } from './BrandIcons';

interface WindowFrameProps {
  win: WindowInstance;
  isFocused: boolean;
  layoutMode: WindowLayoutMode;
  themePresetId?: ThemePresetId;
  windowRadius?: 'rounded-xl' | 'rounded-2xl' | 'rounded-md';
  accentColor?: 'cyan' | 'sky' | 'emerald' | 'amber' | 'violet' | 'rose' | 'slate';
  tiledGeometry?: { left: string; top: string; width: string; height: string };
  onFocus: (id: AppId) => void;
  onClose: (id: AppId) => void;
  onMinimize: (id: AppId) => void;
  onSnap: (id: AppId, snap: SnapSide) => void;
  onMove: (id: AppId, x: number, y: number) => void;
  onResize: (id: AppId, width: number, height: number, x: number, y: number) => void;
  children: React.ReactNode;
}

type CornerZone = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | null;
type ResizeDir = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

export const WindowFrame: React.FC<WindowFrameProps> = ({
  win,
  isFocused,
  layoutMode,
  themePresetId = 'cyberpunk-2077',
  windowRadius = 'rounded-md',
  accentColor = 'cyan',
  tiledGeometry,
  onFocus,
  onClose,
  onMinimize,
  onSnap,
  onMove,
  onResize,
  children,
}) => {
  const isMacCyber = themePresetId === 'macos-cyber-glass';
  const [isDragging, setIsDragging] = useState(false);
  const [dragPreviewSnap, setDragPreviewSnap] = useState<SnapSide>('none');
  const [activeCornerZone, setActiveCornerZone] = useState<CornerZone>(null);
  const [recentCornerChoice, setRecentCornerChoice] = useState<CornerZone>(null);
  const [showSnapLayoutMenu, setShowSnapLayoutMenu] = useState(false);
  const dragOffset = useRef({ x: 0, y: 0 });
  const resizeRef = useRef<{
    dir: ResizeDir;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
  } | null>(null);

  const startResize = (dir: ResizeDir, e: React.PointerEvent<HTMLDivElement>) => {
    if (layoutMode === 'tiling' || win.snap !== 'none') return;
    e.stopPropagation();
    onFocus(win.id);
    resizeRef.current = {
      dir,
      startX: e.clientX,
      startY: e.clientY,
      origX: win.x,
      origY: win.y,
      origW: Math.min(win.width, window.innerWidth - 24),
      origH: Math.min(win.height, window.innerHeight - 130),
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const moveResize = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = resizeRef.current;
    if (!r) return;
    e.stopPropagation();
    const dx = e.clientX - r.startX;
    const dy = e.clientY - r.startY;
    const minW = 460;
    const minH = 340;
    const maxW = window.innerWidth - 16;
    const maxH = window.innerHeight - 116;

    let nextW = r.origW;
    let nextH = r.origH;
    let nextX = r.origX;
    let nextY = r.origY;

    if (r.dir.includes('e')) {
      nextW = Math.max(minW, Math.min(maxW - r.origX, r.origW + dx));
    }
    if (r.dir.includes('s')) {
      nextH = Math.max(minH, Math.min(maxH, r.origH + dy));
    }
    if (r.dir.includes('w')) {
      const clampedW = Math.max(minW, Math.min(r.origW + r.origX - 8, r.origW - dx));
      nextX = r.origX + (r.origW - clampedW);
      nextW = clampedW;
    }
    if (r.dir.includes('n')) {
      const clampedH = Math.max(minH, Math.min(r.origH + r.origY - 48, r.origH - dy));
      nextY = r.origY + (r.origH - clampedH);
      nextH = clampedH;
    }

    onResize(win.id, Math.round(nextW), Math.round(nextH), Math.round(nextX), Math.round(nextY));
  };

  const endResize = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!resizeRef.current) return;
    resizeRef.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const getAppIcon = (id: AppId) => {
    return <AppBrandIcon appId={id} size="sm" />;
  };

  // Detect Windows Aero Snap Edge & Corner Zones (with Half vs Quarter distinction in corners)
  const detectSnapFromCursor = (clientX: number, clientY: number): {
    preview: SnapSide;
    corner: CornerZone;
  } => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    const cornerThresholdX = 150;
    const cornerThresholdYTop = 145; // below top bar (44px)
    const cornerThresholdYBottom = 145; // above bottom area
    const edgeThresholdX = 48;

    const inLeftCornerX = clientX <= cornerThresholdX;
    const inRightCornerX = clientX >= vw - cornerThresholdX;
    const inTopCornerY = clientY <= cornerThresholdYTop;
    const inBottomCornerY = clientY >= vh - cornerThresholdYBottom;

    // Top-Left Angle
    if (inLeftCornerX && inTopCornerY) {
      // Inner 85px = Quarter (1/4), outer 85..150px = Half (1/2)
      const isQuarter = clientX <= 92 && clientY <= 105;
      return {
        preview: isQuarter ? 'top-left' : 'left',
        corner: 'top-left',
      };
    }

    // Top-Right Angle
    if (inRightCornerX && inTopCornerY) {
      const isQuarter = clientX >= vw - 92 && clientY <= 105;
      return {
        preview: isQuarter ? 'top-right' : 'right',
        corner: 'top-right',
      };
    }

    // Bottom-Left Angle
    if (inLeftCornerX && inBottomCornerY) {
      const isQuarter = clientX <= 92 && clientY >= vh - 105;
      return {
        preview: isQuarter ? 'bottom-left' : 'left',
        corner: 'bottom-left',
      };
    }

    // Bottom-Right Angle
    if (inRightCornerX && inBottomCornerY) {
      const isQuarter = clientX >= vw - 92 && clientY >= vh - 105;
      return {
        preview: isQuarter ? 'bottom-right' : 'right',
        corner: 'bottom-right',
      };
    }

    // Left / Right vertical edges -> Half screen (1/2)
    if (clientX <= edgeThresholdX) {
      return { preview: 'left', corner: null };
    }
    if (clientX >= vw - edgeThresholdX) {
      return { preview: 'right', corner: null };
    }

    // Top center edge -> Maximize
    if (clientY <= 54) {
      return { preview: 'maximized', corner: null };
    }

    return { preview: 'none', corner: null };
  };

  const handlePointerDownHeader = (e: React.PointerEvent<HTMLDivElement>) => {
    onFocus(win.id);
    setShowSnapLayoutMenu(false);
    if (layoutMode === 'tiling') return;
    if ((e.target as HTMLElement).closest('button')) return;

    if (win.snap !== 'none') {
      onSnap(win.id, 'none');
    }

    setIsDragging(true);
    setRecentCornerChoice(null);
    dragOffset.current = {
      x: e.clientX - win.x,
      y: e.clientY - win.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMoveHeader = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || layoutMode === 'tiling') return;
    const nextX = Math.max(8, Math.min(window.innerWidth - 260, e.clientX - dragOffset.current.x));
    const nextY = Math.max(48, Math.min(window.innerHeight - 120, e.clientY - dragOffset.current.y));
    onMove(win.id, nextX, nextY);

    const { preview, corner } = detectSnapFromCursor(e.clientX, e.clientY);
    setDragPreviewSnap(preview);
    setActiveCornerZone(corner);
  };

  const handlePointerUpHeader = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setIsDragging(false);

    if (dragPreviewSnap !== 'none') {
      onSnap(win.id, dragPreviewSnap);
      if (activeCornerZone) {
        setRecentCornerChoice(activeCornerZone);
      }
    }

    setDragPreviewSnap('none');
    setActiveCornerZone(null);

    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if not captured
    }
  };

  // Helper to compute geometry for any SnapSide (1/2 screen, 1/4 corner screen, or maximized)
  const getSnapGeometry = (snapType: SnapSide): React.CSSProperties => {
    const halfHeight = 'calc((100vh - 124px) / 2)';
    const bottomHalfTop = 'calc(52px + (100vh - 124px) / 2 + 8px)';

    switch (snapType) {
      case 'maximized':
        return {
          left: '10px',
          top: '52px',
          width: 'calc(100vw - 20px)',
          height: 'calc(100vh - 116px)',
        };
      case 'left':
        return {
          left: '10px',
          top: '52px',
          width: 'calc(50vw - 14px)',
          height: 'calc(100vh - 116px)',
        };
      case 'right':
        return {
          left: 'calc(50vw + 4px)',
          top: '52px',
          width: 'calc(50vw - 14px)',
          height: 'calc(100vh - 116px)',
        };
      case 'top-left':
        return {
          left: '10px',
          top: '52px',
          width: 'calc(50vw - 14px)',
          height: halfHeight,
        };
      case 'top-right':
        return {
          left: 'calc(50vw + 4px)',
          top: '52px',
          width: 'calc(50vw - 14px)',
          height: halfHeight,
        };
      case 'bottom-left':
        return {
          left: '10px',
          top: bottomHalfTop,
          width: 'calc(50vw - 14px)',
          height: halfHeight,
        };
      case 'bottom-right':
        return {
          left: 'calc(50vw + 4px)',
          top: bottomHalfTop,
          width: 'calc(50vw - 14px)',
          height: halfHeight,
        };
      default:
        return {};
    }
  };

  // Compute CSS positioning based on layoutMode and snap
  let positionStyle: React.CSSProperties = {};

  if (layoutMode === 'tiling' && tiledGeometry) {
    positionStyle = {
      left: tiledGeometry.left,
      top: tiledGeometry.top,
      width: tiledGeometry.width,
      height: tiledGeometry.height,
      zIndex: win.zIndex,
    };
  } else if (win.snap !== 'none') {
    positionStyle = {
      ...getSnapGeometry(win.snap),
      zIndex: win.zIndex,
    };
  } else {
    positionStyle = {
      left: `${win.x}px`,
      top: `${win.y}px`,
      width: `${Math.min(win.width, typeof window !== 'undefined' ? window.innerWidth - 24 : win.width)}px`,
      height: `${Math.min(win.height, typeof window !== 'undefined' ? window.innerHeight - 130 : win.height)}px`,
      zIndex: win.zIndex,
    };
  }

  const focusBorderMap: Record<string, string> = {
    cyan: 'border-cyan-400/65 dark:border-cyan-400/55 shadow-[0_0_34px_rgba(0,240,255,0.2),0_0_54px_rgba(255,42,109,0.14),0_22px_54px_rgba(0,0,0,0.68)]',
    sky: 'border-sky-500/65 dark:border-sky-400/55 shadow-[0_0_28px_rgba(56,189,248,0.18),0_0_46px_rgba(255,42,109,0.12),0_22px_50px_rgba(0,0,0,0.65)]',
    emerald: 'border-emerald-500/65 dark:border-emerald-400/55 shadow-[0_0_28px_rgba(52,211,153,0.18),0_22px_50px_rgba(0,0,0,0.65)]',
    amber: 'border-yellow-400/65 dark:border-[#fcee0a]/60 shadow-[0_0_28px_rgba(252,238,10,0.2),0_0_46px_rgba(255,42,109,0.12),0_22px_50px_rgba(0,0,0,0.68)]',
    violet: 'border-violet-500/65 dark:border-violet-400/55 shadow-[0_0_28px_rgba(167,139,250,0.2),0_22px_50px_rgba(0,0,0,0.65)]',
    rose: 'border-rose-500/65 dark:border-[#ff2a6d]/60 shadow-[0_0_30px_rgba(255,42,109,0.22),0_22px_50px_rgba(0,0,0,0.68)]',
    slate: 'border-slate-400/60 dark:border-slate-500/55 shadow-2xl',
  };

  const focusTopLineMap: Record<string, string> = {
    cyan: 'from-[#00f0ff] via-[#ff2a6d] to-[#fcee0a]',
    sky: 'from-[#00f0ff] via-indigo-400 to-[#ff2a6d]',
    emerald: 'from-emerald-400 via-[#00f0ff] to-[#fcee0a]',
    amber: 'from-[#fcee0a] via-[#ff2a6d] to-[#00f0ff]',
    violet: 'from-[#00f0ff] via-fuchsia-500 to-[#fcee0a]',
    rose: 'from-[#ff2a6d] via-fuchsia-500 to-[#00f0ff]',
    slate: 'from-cyan-400/70 via-slate-300/70 to-fuchsia-400/70',
  };

  const snapLabelMap: Record<SnapSide, string> = {
    none: '',
    left: 'Moitié Gauche (1/2 Écran)',
    right: 'Moitié Droite (1/2 Écran)',
    'top-left': 'Angle Haut-Gauche (1/4 Écran)',
    'top-right': 'Angle Haut-Droit (1/4 Écran)',
    'bottom-left': 'Angle Bas-Gauche (1/4 Écran)',
    'bottom-right': 'Angle Bas-Droit (1/4 Écran)',
    maximized: 'Plein Écran Maximisé',
  };

  // Determine the matching half or quarter when a window is snapped in a corner or side
  const getOppositeCornerOrHalf = (): { target: SnapSide; label: string } | null => {
    if (win.snap === 'top-left' || win.snap === 'bottom-left') {
      return { target: 'left', label: 'Passer en Moitié Gauche (1/2)' };
    }
    if (win.snap === 'top-right' || win.snap === 'bottom-right') {
      return { target: 'right', label: 'Passer en Moitié Droite (1/2)' };
    }
    if (win.snap === 'left') {
      const quarterTarget: SnapSide = recentCornerChoice === 'bottom-left' ? 'bottom-left' : 'top-left';
      return {
        target: quarterTarget,
        label: quarterTarget === 'bottom-left' ? 'Passer en Quart Bas-Gauche (1/4)' : 'Passer en Quart Haut-Gauche (1/4)',
      };
    }
    if (win.snap === 'right') {
      const quarterTarget: SnapSide = recentCornerChoice === 'bottom-right' ? 'bottom-right' : 'top-right';
      return {
        target: quarterTarget,
        label: quarterTarget === 'bottom-right' ? 'Passer en Quart Bas-Droit (1/4)' : 'Passer en Quart Haut-Droit (1/4)',
      };
    }
    return null;
  };

  const quickToggleSnap = getOppositeCornerOrHalf();

  return (
    <>
      {/* Live Translucent Windows Aero Snap Preview Overlay while dragging */}
      {isDragging && dragPreviewSnap !== 'none' && (
        <div
          style={{
            ...getSnapGeometry(dragPreviewSnap),
            zIndex: win.zIndex - 1,
          }}
          className="fixed rounded-md border-2 border-cyan-400 bg-cyan-500/15 backdrop-blur-md pointer-events-none transition-all duration-100 flex flex-col items-center justify-center shadow-[0_0_30px_rgba(0,240,255,0.28)]"
        >
          <div className="px-4 py-2 cyber-chamfer-sm bg-[#060913]/95 border border-cyan-400/70 text-white text-xs font-bold shadow-xl flex flex-col items-center gap-1">
            <span className="font-display tracking-wide text-cyan-300">Ancrage Windows Snap : {snapLabelMap[dragPreviewSnap]}</span>
            {activeCornerZone && (
              <span className="text-[11px] font-normal text-slate-300">
                Angle détecté : pointez au coin extrême pour <strong className="text-[#fcee0a]">1/4 d’écran</strong> ou décalez légèrement pour <strong className="text-cyan-300">1/2 écran</strong>
              </span>
            )}
          </div>
        </div>
      )}

      <div
        style={positionStyle}
        onMouseDown={() => onFocus(win.id)}
        className={`fixed flex flex-col ${isMacCyber ? 'rounded-2xl' : windowRadius} overflow-hidden transition-shadow duration-150 ${
          isMacCyber
            ? `backdrop-blur-3xl backdrop-saturate-200 ${
                isFocused
                  ? 'border border-white/25 dark:border-cyan-300/45 ring-1 ring-inset ring-white/20 shadow-[0_0_40px_rgba(0,240,255,0.22),0_0_64px_rgba(255,42,109,0.16),0_28px_72px_rgba(0,0,0,0.7)]'
                  : 'border border-white/15 dark:border-white/15 shadow-xl opacity-90'
              } bg-gradient-to-br from-white/55 via-sky-50/48 to-fuchsia-50/48 dark:from-[#081d38]/48 dark:via-[#150e36]/46 dark:to-[#300a2e]/48`
            : `backdrop-blur-2xl backdrop-saturate-150 ${
                isFocused
                  ? `border ${focusBorderMap[accentColor] || focusBorderMap.cyan}`
                  : 'border border-slate-300/60 dark:border-cyan-400/25 shadow-lg opacity-92'
              } bg-gradient-to-br from-white/64 via-sky-50/58 to-fuchsia-50/58 dark:from-[#042138]/58 dark:via-[#140a32]/56 dark:to-[#35072b]/58`
        }`}
      >
        {/* Subtle Cyberpunk 2077 Ambient Dual-Tone Glass Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-20 w-72 h-72 rounded-full bg-cyan-400/14 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-20 w-80 h-80 rounded-full bg-[#ff2a6d]/16 blur-3xl"
        />

        {/* Top Razor Laser Accent Line (Specular Glass Sheen in macOS Liquid Cyber mode) */}
        <div
          aria-hidden="true"
          className={`relative z-10 ${isMacCyber ? 'h-[1.5px]' : 'h-[2px]'} w-full bg-gradient-to-r shrink-0 transition-opacity ${
            isMacCyber
              ? isFocused
                ? 'from-white/50 via-[#00f0ff] to-[#ff2a6d] opacity-95'
                : 'from-white/25 via-cyan-300/30 to-transparent opacity-60'
              : isFocused
                ? `${focusTopLineMap[accentColor] || focusTopLineMap.cyan} opacity-100`
                : 'from-cyan-400/35 via-[#ff2a6d]/35 to-transparent opacity-60'
          }`}
        />

        {/* Window Title Bar */}
        <div
          onPointerDown={handlePointerDownHeader}
          onPointerMove={handlePointerMoveHeader}
          onPointerUp={handlePointerUpHeader}
          onDoubleClick={() =>
            onSnap(win.id, win.snap === 'maximized' ? 'none' : 'maximized')
          }
          className={`relative z-10 flex items-center justify-between px-3.5 py-2 border-b select-none ${
            layoutMode === 'floating' ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'
          } ${
            isMacCyber
              ? isFocused
                ? 'bg-gradient-to-r from-white/40 via-sky-50/32 to-fuchsia-50/32 dark:from-[#092344]/46 dark:via-[#18113c]/42 dark:to-[#360b32]/46 border-white/20 dark:border-white/15'
                : 'bg-white/25 dark:bg-[#07162c]/36 border-white/10'
              : isFocused
                ? 'bg-gradient-to-r from-white/50 via-sky-50/45 to-fuchsia-50/45 dark:from-[#052642]/56 dark:via-[#190c3a]/52 dark:to-[#3a082f]/56 border-slate-200/70 dark:border-cyan-400/25'
                : 'bg-gradient-to-r from-white/40 via-sky-50/35 to-fuchsia-50/35 dark:from-[#041b30]/45 dark:via-[#12082a]/45 dark:to-[#2b0622]/45 border-slate-200/50 dark:border-cyan-500/15'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {/* Authentic macOS Traffic-Light Controls with Cyberpunk Neon Glow */}
            {isMacCyber && (
              <div className="group/lights flex items-center gap-2 mr-1.5 shrink-0">
                <button
                  onClick={() => onClose(win.id)}
                  title="Fermer la fenêtre"
                  className="w-3.5 h-3.5 rounded-full bg-[#ff5f57] hover:shadow-[0_0_10px_#ff2a6d] border border-black/15 flex items-center justify-center transition-all"
                >
                  <X className="w-2 h-2 text-[#4c0002] opacity-0 group-hover/lights:opacity-100 transition-opacity" strokeWidth={3} />
                </button>
                <button
                  onClick={() => onMinimize(win.id)}
                  title="Réduire dans le Dock"
                  className="w-3.5 h-3.5 rounded-full bg-[#febc2e] hover:shadow-[0_0_10px_#fcee0a] border border-black/15 flex items-center justify-center transition-all"
                >
                  <Minus className="w-2 h-2 text-[#6b4700] opacity-0 group-hover/lights:opacity-100 transition-opacity" strokeWidth={3} />
                </button>
                {layoutMode === 'floating' && (
                  <button
                    onClick={() =>
                      onSnap(win.id, win.snap === 'maximized' ? 'none' : 'maximized')
                    }
                    title="Plein écran / Restaurer"
                    className="w-3.5 h-3.5 rounded-full bg-[#28c840] hover:shadow-[0_0_10px_#00f0ff] border border-black/15 flex items-center justify-center transition-all"
                  >
                    <Maximize2 className="w-2 h-2 text-[#004d0a] opacity-0 group-hover/lights:opacity-100 transition-opacity" strokeWidth={3} />
                  </button>
                )}
              </div>
            )}

            {getAppIcon(win.id)}
            <div className="flex items-center gap-2 truncate">
              <span className="text-xs font-bold font-display tracking-wide text-slate-900 dark:text-cyan-50 truncate">
                {win.title}
              </span>
              <span aria-hidden="true" className="text-cyan-500/60 hidden sm:inline">·</span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate hidden sm:inline">
                {win.subtitle}
              </span>
            </div>
          </div>

          {/* Window Snap & Control Actions */}
          <div className="flex items-center gap-1 shrink-0 relative">
            {layoutMode === 'floating' && (
              <div className="hidden sm:flex items-center mr-1 border-r border-slate-200 dark:border-slate-800 pr-1.5 gap-1">
                {/* Quick Toggle between 1/2 and 1/4 when snapped */}
                {quickToggleSnap && (
                  <button
                    onClick={() => onSnap(win.id, quickToggleSnap.target)}
                    title={quickToggleSnap.label}
                    className="px-2 py-0.5 text-[10px] font-semibold rounded-md bg-sky-500/15 text-sky-600 dark:text-sky-400 border border-sky-500/30 hover:bg-sky-500/25 flex items-center gap-1 transition-colors"
                  >
                    <ArrowLeftRight className="w-3 h-3" />
                    <span>{quickToggleSnap.label}</span>
                  </button>
                )}

                {/* Half Screen Quick Buttons */}
                <button
                  onClick={() => onSnap(win.id, win.snap === 'left' ? 'none' : 'left')}
                  title="Moitié Gauche (1/2 écran)"
                  className={`px-1.5 py-1 text-[10px] font-mono rounded hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors ${
                    win.snap === 'left' ? 'text-sky-500 font-bold bg-sky-500/10' : 'text-slate-500'
                  }`}
                >
                  ½G
                </button>
                <button
                  onClick={() => onSnap(win.id, win.snap === 'right' ? 'none' : 'right')}
                  title="Moitié Droite (1/2 écran)"
                  className={`px-1.5 py-1 text-[10px] font-mono rounded hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors ${
                    win.snap === 'right' ? 'text-sky-500 font-bold bg-sky-500/10' : 'text-slate-500'
                  }`}
                >
                  ½D
                </button>

                {/* Windows 11 Snap Layouts Selector (1/2 Halves & 1/4 Corners) */}
                <button
                  onClick={() => setShowSnapLayoutMenu((v) => !v)}
                  title="Grille d’ancrage Windows Snap (Moitié 1/2 ou Quart d’écran 1/4 dans les angles)"
                  className={`p-1.5 rounded-lg transition-colors flex items-center gap-1 text-[10px] font-mono ${
                    showSnapLayoutMenu ||
                    win.snap === 'top-left' ||
                    win.snap === 'top-right' ||
                    win.snap === 'bottom-left' ||
                    win.snap === 'bottom-right'
                      ? 'bg-sky-500/15 text-sky-500 font-bold'
                      : 'text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>½ · ¼</span>
                </button>
              </div>
            )}

            {/* Windows 11 Snap Layouts Popover Menu */}
            {showSnapLayoutMenu && layoutMode === 'floating' && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute right-12 top-8 z-50 w-72 p-3 rounded-md border border-slate-200/70 dark:border-cyan-400/40 bg-gradient-to-br from-white/75 via-sky-50/72 to-fuchsia-50/72 dark:from-[#042138]/75 dark:via-[#140a32]/74 dark:to-[#35072b]/75 backdrop-blur-2xl backdrop-saturate-150 shadow-2xl space-y-3 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold font-display tracking-wide text-slate-900 dark:text-cyan-100">
                    Ancrage d’Angle (1/2 ou 1/4)
                  </span>
                  <button
                    onClick={() => {
                      onSnap(win.id, 'none');
                      setShowSnapLayoutMenu(false);
                    }}
                    className="text-[11px] text-sky-500 hover:underline"
                  >
                    Restaurer
                  </button>
                </div>

                {/* Layout 1: 2 Halves (1/2 screen) */}
                <div className="space-y-1">
                  <div className="text-[10px] text-slate-400 font-medium">
                    Moitié d’écran (50% Gauche ou Droite)
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 h-12 p-1.5 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <button
                      onClick={() => {
                        onSnap(win.id, 'left');
                        setShowSnapLayoutMenu(false);
                      }}
                      className={`rounded-lg border text-[10px] font-bold transition-colors ${
                        win.snap === 'left'
                          ? 'bg-sky-600 text-white border-sky-400'
                          : 'bg-sky-500/15 hover:bg-sky-500/35 border-sky-500/40 text-sky-600 dark:text-sky-300'
                      }`}
                    >
                      ½ Gauche
                    </button>
                    <button
                      onClick={() => {
                        onSnap(win.id, 'right');
                        setShowSnapLayoutMenu(false);
                      }}
                      className={`rounded-lg border text-[10px] font-bold transition-colors ${
                        win.snap === 'right'
                          ? 'bg-sky-600 text-white border-sky-400'
                          : 'bg-sky-500/15 hover:bg-sky-500/35 border-sky-500/40 text-sky-600 dark:text-sky-300'
                      }`}
                    >
                      ½ Droite
                    </button>
                  </div>
                </div>

                {/* Layout 2: 4 Quarters (1/4 screen corners) */}
                <div className="space-y-1">
                  <div className="text-[10px] text-slate-400 font-medium">
                    Quart d’écran dans les 4 angles (25%)
                  </div>
                  <div className="grid grid-cols-2 grid-rows-2 gap-1.5 h-20 p-1.5 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <button
                      onClick={() => {
                        onSnap(win.id, 'top-left');
                        setShowSnapLayoutMenu(false);
                      }}
                      className={`rounded-lg border text-[10px] font-bold transition-colors ${
                        win.snap === 'top-left'
                          ? 'bg-emerald-600 text-white border-emerald-400'
                          : 'bg-emerald-500/15 hover:bg-emerald-500/35 border-emerald-500/40 text-emerald-600 dark:text-emerald-300'
                      }`}
                    >
                      ¼ Haut-G
                    </button>
                    <button
                      onClick={() => {
                        onSnap(win.id, 'top-right');
                        setShowSnapLayoutMenu(false);
                      }}
                      className={`rounded-lg border text-[10px] font-bold transition-colors ${
                        win.snap === 'top-right'
                          ? 'bg-emerald-600 text-white border-emerald-400'
                          : 'bg-emerald-500/15 hover:bg-emerald-500/35 border-emerald-500/40 text-emerald-600 dark:text-emerald-300'
                      }`}
                    >
                      ¼ Haut-D
                    </button>
                    <button
                      onClick={() => {
                        onSnap(win.id, 'bottom-left');
                        setShowSnapLayoutMenu(false);
                      }}
                      className={`rounded-lg border text-[10px] font-bold transition-colors ${
                        win.snap === 'bottom-left'
                          ? 'bg-emerald-600 text-white border-emerald-400'
                          : 'bg-emerald-500/15 hover:bg-emerald-500/35 border-emerald-500/40 text-emerald-600 dark:text-emerald-300'
                      }`}
                    >
                      ¼ Bas-G
                    </button>
                    <button
                      onClick={() => {
                        onSnap(win.id, 'bottom-right');
                        setShowSnapLayoutMenu(false);
                      }}
                      className={`rounded-lg border text-[10px] font-bold transition-colors ${
                        win.snap === 'bottom-right'
                          ? 'bg-emerald-600 text-white border-emerald-400'
                          : 'bg-emerald-500/15 hover:bg-emerald-500/35 border-emerald-500/40 text-emerald-600 dark:text-emerald-300'
                      }`}
                    >
                      ¼ Bas-D
                    </button>
                  </div>
                </div>
              </div>
            )}

            {!isMacCyber && (
              <>
                <button
                  onClick={() => onMinimize(win.id)}
                  title="Réduire dans la barre des tâches"
                  className="p-1.5 rounded-md text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-cyan-500/15 hover:text-slate-900 dark:hover:text-cyan-300 transition-colors"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>

                {layoutMode === 'floating' && (
                  <button
                    onClick={() =>
                      onSnap(win.id, win.snap === 'maximized' ? 'none' : 'maximized')
                    }
                    title="Agrandir / Restaurer"
                    className="p-1.5 rounded-md text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-cyan-500/15 hover:text-slate-900 dark:hover:text-cyan-300 transition-colors"
                  >
                    {win.snap === 'maximized' ? (
                      <Columns className="w-3.5 h-3.5" />
                    ) : (
                      <Maximize2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                )}

                <button
                  onClick={() => onClose(win.id)}
                  title="Fermer la fenêtre"
                  className="p-1.5 rounded-md text-slate-500 dark:text-slate-400 hover:bg-[#ff2a6d] hover:text-white transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Window Body — Translucent Cyberpunk Glass Surface */}
        <div className="relative z-10 flex-1 overflow-hidden cyber-glass-window">{children}</div>

        {/* Native 8-Way Interactive Resize Handles (Floating Mode) */}
        {layoutMode === 'floating' && win.snap === 'none' && (
          <>
            <div onPointerDown={(e) => startResize('n', e)} onPointerMove={moveResize} onPointerUp={endResize} className="absolute top-0 left-2 right-2 h-1.5 cursor-ns-resize z-30" />
            <div onPointerDown={(e) => startResize('s', e)} onPointerMove={moveResize} onPointerUp={endResize} className="absolute bottom-0 left-2 right-2 h-1.5 cursor-ns-resize z-30" />
            <div onPointerDown={(e) => startResize('w', e)} onPointerMove={moveResize} onPointerUp={endResize} className="absolute top-2 bottom-2 left-0 w-1.5 cursor-ew-resize z-30" />
            <div onPointerDown={(e) => startResize('e', e)} onPointerMove={moveResize} onPointerUp={endResize} className="absolute top-2 bottom-2 right-0 w-1.5 cursor-ew-resize z-30" />
            <div onPointerDown={(e) => startResize('nw', e)} onPointerMove={moveResize} onPointerUp={endResize} className="absolute top-0 left-0 w-3 h-3 cursor-nwse-resize z-30" />
            <div onPointerDown={(e) => startResize('ne', e)} onPointerMove={moveResize} onPointerUp={endResize} className="absolute top-0 right-0 w-3 h-3 cursor-nesw-resize z-30" />
            <div onPointerDown={(e) => startResize('sw', e)} onPointerMove={moveResize} onPointerUp={endResize} className="absolute bottom-0 left-0 w-3 h-3 cursor-nesw-resize z-30" />
            <div onPointerDown={(e) => startResize('se', e)} onPointerMove={moveResize} onPointerUp={endResize} className="absolute bottom-0 right-0 w-3.5 h-3.5 cursor-nwse-resize z-30" />
          </>
        )}
      </div>
    </>
  );
};
