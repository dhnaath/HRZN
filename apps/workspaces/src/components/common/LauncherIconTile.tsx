import React, { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Pin } from "lucide-react";

export interface LauncherIconTileProps {
  title: string;
  subtitle?: string;
  to?: string;
  icon: React.ComponentType<{
    className?: string;
    size?: number;
    strokeWidth?: number;
  }>;
  customImageSrc?: string | null;
  iconBg: {
    className: string;
    style?: React.CSSProperties;
  };
  isPinned?: boolean;
  disabled?: boolean;
  onUnpin?: () => void;
  onOpenBook?: () => void;
  onFallbackClick?: () => void;
  cornerMenu?: React.ReactNode;
  cardRef?: React.Ref<HTMLDivElement>;
}

export function LauncherIconTile({
  title,
  subtitle,
  to,
  icon: DisplayIcon,
  customImageSrc,
  iconBg,
  isPinned = false,
  disabled = false,
  onUnpin,
  onOpenBook,
  onFallbackClick,
  cornerMenu,
  cardRef,
}: LauncherIconTileProps) {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [customImageSrc]);

  const mainPath = to ? to.split("?")[0] : "";
  const mainSearch =
    to && to.includes("?")
      ? Object.fromEntries(new URLSearchParams(to.split("?")[1]))
      : undefined;

  const iconCircle = (
    <div
      className={`relative size-[52px] sm:size-[68px] xl:size-[72px] rounded-full overflow-hidden flex items-center justify-center text-white ${iconBg.className} shadow-[0_8px_18px_-5px_rgba(0,0,0,0.20),0_3px_8px_-3px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white/25 transition-transform duration-200 ease-out ${
        disabled
          ? "opacity-55 saturate-50"
          : "group-hover/icon-tile:scale-[1.07] group-hover/icon-tile:-translate-y-1 group-active/icon-tile:scale-[0.97]"
      }`}
      style={iconBg.style}
    >
      {customImageSrc && !imageError ? (
        <img
          src={customImageSrc}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setImageError(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <DisplayIcon
          className="size-[22px] sm:size-[29px] xl:size-[30px] opacity-95 drop-shadow-[0_2px_4px_rgba(0,0,0,0.20)]"
          strokeWidth={1.75}
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full bg-linear-to-b from-white/22 via-transparent to-black/12"
      />
    </div>
  );

  const labelBlock = (
    <div className="mt-1.5 sm:mt-2 w-full max-w-[92px] sm:max-w-[124px] text-center px-0.5">
      <h4
        className={`text-[11px] sm:text-[12.5px] font-semibold tracking-[-0.01em] transition-colors leading-[1.24] sm:leading-[1.28] line-clamp-2 ${
          disabled
            ? "text-muted-foreground"
            : "text-foreground group-hover/icon-tile:text-primary"
        }`}
      >
        {title}
      </h4>
      {subtitle && (
        <span className="mt-0.5 block text-[9.5px] sm:text-[11px] font-medium text-muted-foreground/85 leading-tight truncate">
          {subtitle}
        </span>
      )}
    </div>
  );

  return (
    <div
      ref={cardRef}
      data-launcher-icon-tile="true"
      className="relative group/icon-tile flex flex-col items-center justify-start pt-1 pb-1.5 px-0.5 rounded-2xl select-none"
    >
      {cornerMenu && (
        <div className="absolute top-0 right-1/2 translate-x-[34px] sm:translate-x-[48px] z-20 opacity-0 group-hover/icon-tile:opacity-100 focus-within:opacity-100 transition-opacity duration-150 bg-card/95 dark:bg-zinc-900/95 backdrop-blur-md rounded-full shadow-sm">
          {cornerMenu}
        </div>
      )}

      {isPinned && onUnpin && (
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onUnpin();
          }}
          className="absolute top-0 left-1/2 -translate-x-[34px] sm:-translate-x-[46px] z-20 p-1 rounded-full border border-primary/25 bg-card/95 text-primary shadow-sm hover:bg-primary/15 transition-all cursor-pointer active:scale-95"
          title="Lepas pin dari bagian atas halaman"
          aria-label="Lepas pin kartu"
        >
          <Pin size={11} className="fill-primary rotate-45" />
        </button>
      )}

      {disabled ? (
        <div
          aria-disabled="true"
          className="flex flex-col items-center outline-none w-full cursor-default"
          title={subtitle ? `${title} — ${subtitle}` : title}
        >
          {iconCircle}
          {labelBlock}
        </div>
      ) : onOpenBook ? (
        <button
          type="button"
          onClick={onOpenBook}
          className="flex flex-col items-center outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 rounded-2xl w-full cursor-pointer bg-transparent border-0 p-0"
          title={`Buka 10 Jenis Komponen — ${title}`}
        >
          {iconCircle}
          {labelBlock}
        </button>
      ) : mainPath ? (
        <Link
          to={mainPath as any}
          search={mainSearch as any}
          className="flex flex-col items-center outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 rounded-2xl w-full"
          title={subtitle ? `${title} — ${subtitle}` : title}
        >
          {iconCircle}
          {labelBlock}
        </Link>
      ) : (
        <button
          type="button"
          onClick={onFallbackClick}
          className="flex flex-col items-center outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 rounded-2xl w-full cursor-pointer bg-transparent border-0 p-0"
          title={subtitle ? `${title} — ${subtitle}` : title}
        >
          {iconCircle}
          {labelBlock}
        </button>
      )}
    </div>
  );
}
