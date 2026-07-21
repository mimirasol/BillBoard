import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import { useMediaModal } from "../context/MediaModalContext";

export default function MediaModal() {
  const { state, close, setIndex } = useMediaModal();

  useEffect(() => {
    if (!state) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight")
        setIndex(Math.min(state.index + 1, state.assets.length - 1));
      if (e.key === "ArrowLeft") setIndex(Math.max(state.index - 1, 0));
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [state, close, setIndex]);

  const asset = state?.assets[state.index];

  return (
    <AnimatePresence>
      {state && asset && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/90 backdrop-blur-sm p-4 sm:p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
        >
          <button
            onClick={close}
            className="absolute top-5 right-5 z-10 grid h-12 w-12 place-items-center rounded-full bg-white text-ink text-xl font-bold hover:bg-pink hover:text-white transition-colors"
            aria-label="Close"
          >
            ✕
          </button>

          {state.brand && (
            <div className="absolute top-6 left-6 z-10 pill bg-yolk text-ink">
              {state.brand}
            </div>
          )}

          <motion.div
            key={state.index}
            className="relative max-h-[85vh] max-w-5xl w-full flex items-center justify-center"
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
          >
            {asset.kind === "video" ? (
              <video
                src={asset.videoSrc}
                poster={asset.src}
                className="max-h-[85vh] w-auto rounded-2xl border-4 border-white shadow-soft"
                controls
                autoPlay
                loop
                playsInline
              />
            ) : (
              <img
                src={asset.src}
                alt={asset.alt}
                className="max-h-[85vh] w-auto rounded-2xl border-4 border-white shadow-soft object-contain"
              />
            )}
          </motion.div>

          {state.assets.length > 1 && (
            <div
              className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2"
              onClick={(e) => e.stopPropagation()}
            >
              {state.assets.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setIndex(i)}
                  className={`h-3 rounded-full transition-all ${
                    i === state.index ? "w-8 bg-pink" : "w-3 bg-white/60"
                  }`}
                  aria-label={`Go to media ${i + 1}`}
                />
              ))}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
