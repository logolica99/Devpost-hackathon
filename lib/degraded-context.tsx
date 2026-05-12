'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

interface DegradedContextValue {
  tier: string;
  setTier: (tier: string) => void;
}

const DegradedContext = createContext<DegradedContextValue>({ tier: 'claude', setTier: () => {} });

export function DegradedProvider({ children }: { children: ReactNode }) {
  const [tier, setTier] = useState('claude');
  return (
    <DegradedContext.Provider value={{ tier, setTier }}>
      {children}
    </DegradedContext.Provider>
  );
}

export const useDegraded = () => useContext(DegradedContext);
