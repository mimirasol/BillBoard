import { useMediaModal } from "../context/MediaModalContext";
import type { MediaAsset } from "../types";
import { ExpandIcon, PlayIcon } from "./icons";

interface Props {
  assets: MediaAsset[];
  index?: number;
  brand?: string;
  className?: string;
  /** show the small media-kind tag */
  showKind?: boolean;
  rounded?: string;
}

/**
 * A clickable media surface. Clicking enlarges the asset in a modal
 * (Interactive User Logic: "Media Expansion").
 */
export default function Media({
  assets,
  index = 0,
  brand,
  className = "",
  showKind = true,
  rounded = "rounded-2xl",
}: Props) {
  const { open } = useMediaModal();
  const asset = assets[index];
  if (!asset) return null;

  return (
    <button
      type="button"
      onClick={() => open(assets, index, brand)}
      className={`group relative block w-full overflow-hidden ${rounded} ${className}`}
      aria-label={`Expand ${asset.alt}`}
    >
      {asset.kind === "video" ? (
        <video
          src={asset.videoSrc}
          poster={asset.src}
          className="h-full w-full object-cover"
          muted
          loop
          autoPlay
          playsInline
        />
      ) : (
        <img
          src={asset.src}
          alt={asset.alt}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      )}

      {/* kind badge */}
      {showKind && (
        <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-ink/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white backdrop-blur">
          {asset.kind === "video" && <PlayIcon className="h-3 w-3" />}
          {asset.kind}
        </span>
      )}

      {/* hover expand hint */}
      <span className="pointer-events-none absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-ink opacity-0 transition-opacity duration-200 group-hover:opacity-100">
        <ExpandIcon className="h-4 w-4" />
      </span>
    </button>
  );
}
