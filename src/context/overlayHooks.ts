import { createContext, useContext, useEffect, useRef } from 'react';

export interface OverlayOptions {
  closeOnEscape?: boolean;
  hideBottomNav?: boolean;
  hideBookingBar?: boolean;
}

export interface OverlayEntry {
  id: string;
  onClose: () => void;
  closeOnEscape: boolean;
  hideBottomNav: boolean;
  hideBookingBar: boolean;
  pushedHistory: boolean;
}

export interface OverlayContextValue {
  overlays: OverlayEntry[];
  hasActiveOverlay: boolean;
  shouldHideBottomNav: boolean;
  shouldHideBookingBar: boolean;
  registerOverlay: (id: string, onClose: () => void, options?: OverlayOptions) => () => void;
  getOverlayZIndex: (id: string) => number;
  isTopOverlay: (id: string) => boolean;
}

export const OverlayContext = createContext<OverlayContextValue | null>(null);

export const BASE_OVERLAY_Z = 1000;
export const OVERLAY_Z_STEP = 10;

export function useOverlayContext(): OverlayContextValue {
  const ctx = useContext(OverlayContext);
  if (!ctx) {
    return {
      overlays: [],
      hasActiveOverlay: false,
      shouldHideBottomNav: false,
      shouldHideBookingBar: false,
      registerOverlay: () => () => {},
      getOverlayZIndex: () => BASE_OVERLAY_Z,
      isTopOverlay: () => true,
    };
  }
  return ctx;
}

export function useOverlayRegistration(
  id: string,
  open: boolean,
  onClose: () => void,
  options?: OverlayOptions
): { zIndex: number; isTop: boolean } {
  const { registerOverlay, getOverlayZIndex, isTopOverlay } = useOverlayContext();
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const closeOnEscape = options?.closeOnEscape ?? true;
  const hideBottomNav = options?.hideBottomNav ?? true;
  const hideBookingBar = options?.hideBookingBar ?? false;

  useEffect(() => {
    if (!open) return;
    return registerOverlay(id, () => onCloseRef.current(), {
      closeOnEscape,
      hideBottomNav,
      hideBookingBar,
    });
  }, [id, open, registerOverlay, closeOnEscape, hideBottomNav, hideBookingBar]);

  return {
    zIndex: getOverlayZIndex(id),
    isTop: isTopOverlay(id),
  };
}
