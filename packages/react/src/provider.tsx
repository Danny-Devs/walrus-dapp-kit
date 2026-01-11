// Copyright (c) Danny. Apache-2.0 License.

import React, { createContext, useContext, useMemo } from 'react';
import { createWalrusKit, type WalrusKit, type WalrusKitConfig } from '@walrus-dapp-kit/core';

const WalrusContext = createContext<WalrusKit | null>(null);

export interface WalrusProviderProps {
  config: WalrusKitConfig;
  children: React.ReactNode;
}

export function WalrusProvider({ config, children }: WalrusProviderProps) {
  const walrusKit = useMemo(() => createWalrusKit(config), [config.network]);

  return (
    <WalrusContext.Provider value={walrusKit}>
      {children}
    </WalrusContext.Provider>
  );
}

export function useWalrusKit(): WalrusKit {
  const context = useContext(WalrusContext);
  if (!context) {
    throw new Error('useWalrusKit must be used within a WalrusProvider');
  }
  return context;
}
