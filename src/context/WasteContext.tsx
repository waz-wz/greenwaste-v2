'use client';

import React, { createContext, useContext } from 'react';
import { useWasteSystem } from '@/hooks/useWasteSystem';

type WasteContextValue = ReturnType<typeof useWasteSystem>;

const WasteContext = createContext<WasteContextValue | null>(null);

export function WasteProvider({ children }: { children: React.ReactNode }) {
  const machine = useWasteSystem();
  return <WasteContext.Provider value={machine}>{children}</WasteContext.Provider>;
}

export function useWaste() {
  const context = useContext(WasteContext);
  if (!context) {
    throw new Error('useWaste must be used inside a WasteProvider');
  }
  return context;
}
