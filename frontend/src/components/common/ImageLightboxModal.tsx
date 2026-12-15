import React, { useState, useEffect, useRef } from "react";
import {
  X,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Maximize2,
  Minimize2,
  Download,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Reply,
  Loader2,
  User,
} from "lucide-react";
import { useEscapeKey } from "./useEscapeKey";

interface ImageLightboxModalProps {
  open?: boolean;
  src: string | null;
  images?: string[];
  imageMeta?: Record<string, { caption?: string; message?: any }>;
  alt?: string;
  title?: string;
  subtitle?: string;
  loadingHighRes?: boolean;
  emptyMessage?: string;
  zIndexClassName?: string;
  onImageError?: (failedSrc: string) => void;
  onClose: () => void;
  onReply?: (message: any) => void;
}

const normalizeUrl = (u?: string | null): string => {
  if (!u) return "";
  return u
    .replace(/^https?:\/\/[^\/]+/, "")
    .replace(/^\/backend/, "")
    .replace(/^\/public/, "")
    .replace(/^\/+/, "");
};

export const ImageLightboxModal: React.FC<ImageLightboxModalProps> = ({
  open = false,
  src,
  images = [],
  imageMeta,
  alt = "Visualização da Imagem",
  title,
  subtitle,
  loadingHighRes = false,
  emptyMessage,
  zIndexClassName = "z-[90]",
  onImageError,
  onClose,
  onReply,
}) => {
  // Check if src belongs to the provided conversation images list
  const isSrcInList = Boolean(
    src && images.length > 0 && images.some((img) => normalizeUrl(img) === normalizeUrl(src))
  );

  // If src is explicitly provided and NOT in the conversation images list (e.g. contact profile picture),
  // treat it as a standalone single image with NO carousel!
  const imageList = isSrcInList ? images : src ? [src] : [];

  // Determine initial src: if src matches an item in imageList, pick that item;
  // otherwise, default to src itself
  const getInitialSrc = () => {
    if (src && isSrcInList) {
      const match = imageList.find((img) => normalizeUrl(img) === normalizeUrl(src));
      if (match) return match;
    }
    return src;
  };

  const [currentSrc, setCurrentSrc] = useState<string | null>(getInitialSrc);
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const thumbnailStripRef = useRef<HTMLDivElement | null>(null);
  const prevVisibleRef = useRef(false);

  const currentIndex = currentSrc
    ? imageList.findIndex((img) => normalizeUrl(img) === normalizeUrl(currentSrc))
    : -1;
  const hasMultiple = imageList.length > 1;
  const isVisible = Boolean(open || currentSrc);

  // Sync currentSrc when src or imageList changes
  useEffect(() => {
    if (!src) {
      setCurrentSrc(null);
      return;
    }
    if (isSrcInList && imageList.length > 0) {
      const match = imageList.find((img) => normalizeUrl(img) === normalizeUrl(src));
      setCurrentSrc(match || src);
    } else {
      setCurrentSrc(src);
    }
  }, [src, images, isSrcInList]);

  // Use capture-phase Escape listener to close ONLY this lightbox
  useEscapeKey(onClose, isVisible);

  // Reset transforms on fresh open or multi-image slide switch (preserve zoom during HD upgrade)
  useEffect(() => {
    if (!isVisible) {
      prevVisibleRef.current = false;
      return;
    }
    if (!prevVisibleRef.current || hasMultiple) {
      setScale(1);
      setRotation(0);
      setPosition({ x: 0, y: 0 });
    }
    prevVisibleRef.current = true;
  }, [isVisible, currentSrc, hasMultiple]);

  // Scroll active thumbnail into view
  useEffect(() => {
    if (thumbnailStripRef.current && currentIndex >= 0) {
      const activeThumb = thumbnailStripRef.current.children[currentIndex] as HTMLElement;
      if (activeThumb) {
        activeThumb.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      }
    }
  }, [currentIndex]);

  // Sem loop: trava na primeira e trava na última!
  const canGoPrev = currentIndex > 0;
  const canGoNext = currentIndex >= 0 && currentIndex < imageList.length - 1;

  const handlePrev = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (canGoPrev) {
      setCurrentSrc(imageList[currentIndex - 1]);
    }
  };

  const handleNext = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (canGoNext) {
      setCurrentSrc(imageList[currentIndex + 1]);
    }
  };

  // Keyboard navigation (ArrowLeft & ArrowRight)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isVisible || !currentSrc) return;
      if (e.key === "ArrowLeft" && canGoPrev) {
        setCurrentSrc(imageList[currentIndex - 1]);
      } else if (e.key === "ArrowRight" && canGoNext) {
        setCurrentSrc(imageList[currentIndex + 1]);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isVisible, currentSrc, canGoPrev, canGoNext, currentIndex, imageList]);

  if (!isVisible) return null;

  const handleZoomIn = () => setScale((prev) => Math.min(prev * 1.3, 5));
  const handleZoomOut = () => setScale((prev) => Math.max(prev / 1.3, 0.5));
  const handleRotate = () => setRotation((prev) => (prev + 90) % 360);
  const handleReset = () => {
    setScale(1);
    setRotation(0);
    setPosition({ x: 0, y: 0 });
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.stopPropagation();
    if (e.deltaY < 0) {
      setScale((prev) => Math.min(prev * 1.15, 5));
    } else {
      setScale((prev) => Math.max(prev / 1.15, 0.5));
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (scale <= 1) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPosition({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  const handleDownload = async () => {
    if (!currentSrc) return;
    try {
      const response = await fetch(currentSrc);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const filename = currentSrc.split("/").pop() || "imagem.jpg";
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch {
      // Fallback
      const a = document.createElement("a");
      a.href = currentSrc;
      a.target = "_blank";
      a.download = "imagem.jpg";
      a.click();
    }
  };

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label={title || alt}
      className={`fixed inset-0 ${zIndexClassName} bg-black/95 overscroll-contain flex flex-col items-center justify-between p-4 select-none animate-fadeIn`}
      onClick={onClose}
      onWheel={handleWheel}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Top Floating Controls Bar */}
      <div
        className="w-full max-w-xl flex items-center justify-between px-4 py-2 bg-gray-900/80 backdrop-blur-md rounded-full border border-white/10 text-white z-10 shadow-2xl gap-2"
        onClick={(e) => e.stopPropagation()}
      >
        {title ? (
          <div className="min-w-0 flex-1 pr-2">
            <div className="text-xs sm:text-sm font-semibold text-white truncate">{title}</div>
            {subtitle && <div className="text-[11px] text-gray-400 truncate">{subtitle}</div>}
          </div>
        ) : null}

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {currentSrc && (
            <>
              <button
                type="button"
                onClick={handleZoomIn}
                className="p-2 rounded-full hover:bg-white/10 transition text-gray-300 hover:text-white"
                title="Aumentar zoom (+)"
              >
                <ZoomIn size={18} />
              </button>
          <button
            type="button"
            onClick={handleZoomOut}
            className="p-2 rounded-full hover:bg-white/10 transition text-gray-300 hover:text-white"
            title="Diminuir zoom (-)"
          >
            <ZoomOut size={18} />
          </button>
          <span className="text-xs font-mono text-gray-400 min-w-10 text-center">
            {Math.round(scale * 100)}%
          </span>
          <button
            type="button"
            onClick={handleReset}
            className="p-2 rounded-full hover:bg-white/10 transition text-gray-300 hover:text-white"
            title="Redefinir tamanho"
          >
            <RotateCcw size={18} />
          </button>
          <div className="h-4 w-px bg-white/20 mx-1" />
          <button
            type="button"
            onClick={handleRotate}
            className="p-2 rounded-full hover:bg-white/10 transition text-gray-300 hover:text-white"
            title="Girar 90°"
          >
            <RotateCw size={18} />
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="p-2 rounded-full hover:bg-white/10 transition text-gray-300 hover:text-white"
            title="Tela cheia"
          >
            {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
          </button>
              <button
                type="button"
                onClick={handleDownload}
                className="p-2 rounded-full hover:bg-white/10 transition text-whatsapp-green hover:text-whatsapp-green-dark"
                title="Baixar imagem"
              >
                <Download size={18} />
              </button>
            </>
          )}
          {onReply && currentSrc && imageMeta?.[normalizeUrl(currentSrc)]?.message && (
            <button
              type="button"
              onClick={() => {
                const msg = imageMeta[normalizeUrl(currentSrc)]?.message;
                if (msg) {
                  onReply(msg);
                  onClose();
                }
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-whatsapp-green/20 hover:bg-whatsapp-green/35 text-whatsapp-green text-xs font-semibold transition ml-1 cursor-pointer"
              title="Responder esta imagem"
            >
              <Reply size={15} />
              <span className="hidden sm:inline">Responder</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-full hover:bg-red-500/20 text-gray-300 hover:text-red-400 transition ml-2"
          title="Fechar (Esc)"
        >
          <X size={20} />
        </button>
      </div>

      {/* Main Image Viewport with Navigation Arrows */}
      <div
        className="flex-1 w-full flex items-center justify-center overflow-hidden cursor-grab active:cursor-grabbing relative"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
      >
        {/* Left Arrow (Sem loop: desabilitada na primeira imagem) */}
        {hasMultiple && (
          <button
            type="button"
            onClick={handlePrev}
            disabled={!canGoPrev}
            className={`absolute left-3 sm:left-6 z-20 w-11 h-11 rounded-full flex items-center justify-center transition shadow-2xl ${
              canGoPrev
                ? "bg-gray-900/80 hover:bg-black text-white hover:scale-110 active:scale-95 border border-white/20 cursor-pointer"
                : "bg-gray-900/40 text-gray-600 border border-white/5 cursor-not-allowed opacity-30"
            }`}
            title={canGoPrev ? "Imagem anterior (←)" : "Primeira imagem"}
          >
            <ChevronLeft size={24} />
          </button>
        )}

        {currentSrc ? (
          <img
            src={currentSrc}
            alt={title || alt}
            draggable={false}
            onError={() => {
              if (currentSrc && onImageError) {
                onImageError(currentSrc);
              }
            }}
            style={{
              transform: `translate(${position.x}px, ${position.y}px) scale(${scale}) rotate(${rotation}deg)`,
              transition: isDragging ? "none" : "transform 0.15s ease-out",
            }}
            className="max-h-[72vh] max-w-[88vw] object-contain rounded-lg shadow-2xl pointer-events-auto"
            onClick={(e) => e.stopPropagation()}
            onDoubleClick={() => (scale === 1 ? setScale(2) : handleReset())}
          />
        ) : loadingHighRes ? (
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex flex-col items-center justify-center gap-3 px-6 py-8 rounded-2xl bg-gray-900/80 border border-white/10 text-gray-200 shadow-2xl"
          >
            <Loader2 size={32} className="animate-spin text-whatsapp-green" />
            <span className="text-sm font-medium">Carregando foto em alta resolução...</span>
          </div>
        ) : (
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex flex-col items-center justify-center gap-3 px-8 py-10 rounded-2xl bg-gray-900/80 border border-white/10 text-gray-300 shadow-2xl text-center max-w-sm"
          >
            <div className="w-20 h-20 rounded-full bg-white/10 flex items-center justify-center text-gray-400">
              <User size={36} />
            </div>
            <p className="text-sm font-medium text-gray-200">
              {emptyMessage || "Este contato não possui foto de perfil pública."}
            </p>
          </div>
        )}

        {loadingHighRes && currentSrc && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gray-900/90 border border-white/15 text-xs text-gray-200 shadow-lg backdrop-blur-md z-20"
          >
            <Loader2 size={14} className="animate-spin text-whatsapp-green" />
            <span>Carregando alta resolução...</span>
          </div>
        )}

        {/* Right Arrow (Sem loop: desabilitada na última imagem) */}
        {hasMultiple && (
          <button
            type="button"
            onClick={handleNext}
            disabled={!canGoNext}
            className={`absolute right-3 sm:right-6 z-20 w-11 h-11 rounded-full flex items-center justify-center transition shadow-2xl ${
              canGoNext
                ? "bg-gray-900/80 hover:bg-black text-white hover:scale-110 active:scale-95 border border-white/20 cursor-pointer"
                : "bg-gray-900/40 text-gray-600 border border-white/5 cursor-not-allowed opacity-30"
            }`}
            title={canGoNext ? "Próxima imagem (→)" : "Última imagem"}
          >
            <ChevronRight size={24} />
          </button>
        )}
      </div>

      {/* Caption for active image */}
      {currentSrc && imageMeta?.[normalizeUrl(currentSrc)]?.caption && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="max-w-xl px-4 py-2 bg-gray-900/85 backdrop-blur-md rounded-xl border border-white/10 text-gray-100 text-xs sm:text-sm text-center z-10 my-1 whitespace-pre-wrap break-words shadow-lg"
        >
          {imageMeta[normalizeUrl(currentSrc)]?.caption}
        </div>
      )}

      {/* Bottom Thumbnail Carousel Strip */}
      {hasMultiple && (
        <div
          ref={thumbnailStripRef}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-xl flex items-center gap-2 overflow-x-auto py-2 px-3 bg-gray-900/80 backdrop-blur-md rounded-2xl border border-white/10 z-10 my-1 scrollbar-thin"
        >
          {imageList.map((imgUrl, i) => {
            const isSelected = normalizeUrl(imgUrl) === normalizeUrl(currentSrc);
            return (
              <button
                key={imgUrl + i}
                type="button"
                onClick={() => setCurrentSrc(imgUrl)}
                className={`w-12 h-12 rounded-lg overflow-hidden shrink-0 border-2 transition ${
                  isSelected
                    ? "border-whatsapp-green scale-105 shadow-md ring-2 ring-whatsapp-green/40 opacity-100"
                    : "border-transparent opacity-50 hover:opacity-85"
                }`}
                title={`Imagem ${i + 1} de ${imageList.length}`}
              >
                <img src={imgUrl} alt="" className="w-full h-full object-cover" />
              </button>
            );
          })}
        </div>
      )}

      {/* Hint footer */}
      <div className="text-[11px] text-gray-500 pointer-events-none select-none flex items-center gap-3">
        {hasMultiple && (
          <span className="font-mono text-gray-400">
            {currentIndex + 1} de {imageList.length}
          </span>
        )}
        <span>• Use as setas ← → para navegar • ESC para fechar</span>
      </div>
    </div>
  );
};
