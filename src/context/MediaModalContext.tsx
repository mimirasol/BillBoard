import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { MediaAsset } from "../types";

interface ModalState {
  assets: MediaAsset[];
  index: number;
  brand?: string;
}

interface MediaModalValue {
  state: ModalState | null;
  open: (assets: MediaAsset[], index?: number, brand?: string) => void;
  close: () => void;
  setIndex: (i: number) => void;
}

const MediaModalContext = createContext<MediaModalValue | null>(null);

export function MediaModalProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ModalState | null>(null);

  const open = useCallback(
    (assets: MediaAsset[], index = 0, brand?: string) =>
      setState({ assets, index, brand }),
    []
  );
  const close = useCallback(() => setState(null), []);
  const setIndex = useCallback(
    (i: number) => setState((s) => (s ? { ...s, index: i } : s)),
    []
  );

  const value = useMemo(
    () => ({ state, open, close, setIndex }),
    [state, open, close, setIndex]
  );

  return (
    <MediaModalContext.Provider value={value}>
      {children}
    </MediaModalContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useMediaModal(): MediaModalValue {
  const ctx = useContext(MediaModalContext);
  if (!ctx) throw new Error("useMediaModal must be used within MediaModalProvider");
  return ctx;
}
