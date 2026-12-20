import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import {
  BASE_OVERLAY_Z,
  OVERLAY_Z_STEP,
  OverlayContext,
  type OverlayContextValue,
  type OverlayEntry,
  type OverlayOptions,
} from './overlayHooks';

export const OverlayProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [overlays, setOverlays] = useState<OverlayEntry[]>([]);
  const overlaysRef = useRef<OverlayEntry[]>([]);
  const ignorePopstateCountRef = useRef(0);
  const poppedIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    overlaysRef.current = overlays;
  }, [overlays]);

  const registerOverlay = useCallback(
    (id: string, onClose: () => void, options: OverlayOptions = {}) => {
      const {
        closeOnEscape = true,
        hideBottomNav = true,
        hideBookingBar = false,
      } = options;

      let pushedHistory = false;
      try {
        if (typeof window !== 'undefined' && window.history?.pushState) {
          window.history.pushState({ rinselyOverlayId: id }, '');
          pushedHistory = true;
        }
      } catch {
        pushedHistory = false;
      }

      const entry: OverlayEntry = {
        id,
        onClose,
        closeOnEscape,
        hideBottomNav,
        hideBookingBar,
        pushedHistory,
      };

      poppedIdsRef.current.delete(id);
      setOverlays((prev) => [...prev.filter((item) => item.id !== id), entry]);

      return () => {
        const wasPopped = poppedIdsRef.current.delete(id);
        setOverlays((prev) => prev.filter((item) => item.id !== id));

        if (
          pushedHistory &&
          !wasPopped &&
          typeof window !== 'undefined' &&
          window.history?.state?.rinselyOverlayId === id
        ) {
          ignorePopstateCountRef.current += 1;
          try {
            window.history.back();
          } catch {
            ignorePopstateCountRef.current = Math.max(0, ignorePopstateCountRef.current - 1);
          }
        }
      };
    },
    []
  );

  // Escape key closes only the topmost overlay
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const stack = overlaysRef.current;
      if (stack.length === 0) return;
      const top = stack[stack.length - 1];
      if (top.closeOnEscape) {
        e.preventDefault();
        e.stopPropagation();
        top.onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, []);

  // Android / browser Back navigation closes the topmost overlay
  useEffect(() => {
    const handlePopState = () => {
      if (ignorePopstateCountRef.current > 0) {
        ignorePopstateCountRef.current -= 1;
        return;
      }
      const stack = overlaysRef.current;
      if (stack.length === 0) return;
      const top = stack[stack.length - 1];
      // Mark as already popped synchronously so cleanup never calls history.back() again
      poppedIdsRef.current.add(top.id);
      top.onClose();
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Lock background scrolling cleanly while any overlay is open
  useEffect(() => {
    const hasOverlay = overlays.length > 0;
    if (typeof document === 'undefined') return;
    document.documentElement.toggleAttribute('data-rns-overlay-open', hasOverlay);
    if (!hasOverlay) return;

    const prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [overlays.length]);

  const getOverlayZIndex = useCallback(
    (id: string) => {
      const idx = overlays.findIndex((item) => item.id === id);
      return BASE_OVERLAY_Z + (idx >= 0 ? idx : overlays.length) * OVERLAY_Z_STEP;
    },
    [overlays]
  );

  const isTopOverlay = useCallback(
    (id: string) => overlays.length > 0 && overlays[overlays.length - 1].id === id,
    [overlays]
  );

  const value = useMemo<OverlayContextValue>(
    () => ({
      overlays,
      hasActiveOverlay: overlays.length > 0,
      shouldHideBottomNav: overlays.some((o) => o.hideBottomNav),
      shouldHideBookingBar: overlays.some((o) => o.hideBookingBar),
      registerOverlay,
      getOverlayZIndex,
      isTopOverlay,
    }),
    [overlays, registerOverlay, getOverlayZIndex, isTopOverlay]
  );

  return <OverlayContext.Provider value={value}>{children}</OverlayContext.Provider>;
};

export const OverlayPortal: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  if (typeof document === 'undefined') return null;
  return createPortal(children, document.body);
};
