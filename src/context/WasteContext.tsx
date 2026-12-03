'use client';

import React, { createContext, useContext } from 'react';
import { useWasteSimulation } from '@/hooks/useWasteSimulation';

type WasteContextValue = ReturnType<typeof useWasteSimulation>;

const WasteContext = createContext<WasteContextValue | null>(null);

export function WasteProvider({ children }: { children: React.ReactNode }) {
  const simulation = useWasteSimulation();
  return (
    <WasteContext.Provider value={simulation}>{children}</WasteContext.Provider>
  );
}

export function useWaste() {
  const context = useContext(WasteContext);
  if (!context) {
    throw new Error('useWaste must be used inside a WasteProvider');
  }
  return context;
}
