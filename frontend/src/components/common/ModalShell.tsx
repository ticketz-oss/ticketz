import React from "react";
import { X } from "lucide-react";
import { useEscapeKey } from "./useEscapeKey";

export type ModalSize = "sm" | "md" | "lg" | "xl" | "2xl";

const SIZE_CLASSES: Record<ModalSize, string> = {
  sm: "max-w-md",
  md: "max-w-2xl",
  lg: "max-w-4xl",
  xl: "max-w-5xl",
  "2xl": "max-w-6xl",
};

interface ModalShellProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  iconClassName?: string;
  headerActions?: React.ReactNode;
  size?: ModalSize;
  maxHeightClass?: string;
  children: React.ReactNode;
}

/**
 * Shared WhatsApp Neo modal shell with backdrop click-to-close, Escape key handler,
 * and consistent responsive desktop/mobile framing.
 */
export const ModalShell: React.FC<ModalShellProps> = ({
  open,
  onClose,
  title,
  subtitle,
  icon,
  iconClassName = "bg-whatsapp-green/10 text-whatsapp-green",
  headerActions,
  size = "lg",
  maxHeightClass = "h-[92vh] sm:h-[88vh]",
  children,
}) => {
  useEscapeKey(onClose, open);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60 backdrop-blur-xs animate-fadeIn"
      onClick={onClose}
    >
      <div
        className={`bg-white dark:bg-[#111b21] rounded-2xl w-full ${SIZE_CLASSES[size]} ${maxHeightClass} shadow-2xl border border-whatsapp-light-border dark:border-[#222e35] overflow-hidden flex flex-col`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 sm:px-5 py-3.5 bg-[#f0f2f5] dark:bg-[#202c33] border-b border-whatsapp-light-border dark:border-[#222e35] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {icon && (
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${iconClassName}`}>
                {icon}
              </div>
            )}
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-gray-900 dark:text-[#e9edef] truncate">
                {title}
              </h2>
              {subtitle && (
                <p className="text-[11px] text-gray-500 dark:text-[#8696a0] truncate">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {headerActions}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-200 dark:hover:bg-[#2a3942] transition"
              title="Fechar (Esc)"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          {children}
        </div>
      </div>
    </div>
  );
};

export default ModalShell;
