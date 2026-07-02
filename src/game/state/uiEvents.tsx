import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';

type UiEventType = 'feed-meal' | 'feed-treat' | 'cuddle';
type Listener = (event: UiEventType) => void;

interface UiEventBus {
  emit: (event: UiEventType, durationMs: number) => void;
  subscribe: (fn: Listener) => () => void;
  busy: boolean;
}

const UiEventContext = createContext<UiEventBus | null>(null);

export function UiEventProvider({ children }: { children: ReactNode }) {
  const listeners = useRef<Set<Listener>>(new Set());
  const busyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [busy, setBusy] = useState(false);

  const emit = useCallback((event: UiEventType, durationMs: number) => {
    if (busyTimer.current) return; // déjà une animation en cours → ignore
    setBusy(true);
    listeners.current.forEach((fn) => fn(event));
    busyTimer.current = setTimeout(() => {
      busyTimer.current = null;
      setBusy(false);
    }, durationMs);
  }, []);

  const subscribe = useCallback((fn: Listener) => {
    listeners.current.add(fn);
    return () => listeners.current.delete(fn);
  }, []);

  return (
    <UiEventContext.Provider value={{ emit, subscribe, busy }}>
      {children}
    </UiEventContext.Provider>
  );
}

export function useUiEventBus() {
  const ctx = useContext(UiEventContext);
  if (!ctx) throw new Error('useUiEventBus requires UiEventProvider');
  return ctx;
}

export function useUiEventEmitter() {
  return useUiEventBus().emit;
}

export function useUiEventSubscriber() {
  return useUiEventBus().subscribe;
}

export function useUiBusy() {
  return useUiEventBus().busy;
}
