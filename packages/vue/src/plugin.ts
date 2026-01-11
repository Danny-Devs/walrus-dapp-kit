// Copyright (c) Danny. Apache-2.0 License.

import { inject, type InjectionKey, type App } from 'vue';
import { createWalrusKit, type WalrusKit, type WalrusKitConfig } from '@walrus-dapp-kit/core';

export const walrusKey: InjectionKey<WalrusKit> = Symbol('walrus-kit');

export interface WalrusPluginOptions {
  config: WalrusKitConfig;
}

export function createWalrusPlugin(options: WalrusPluginOptions) {
  const walrusKit = createWalrusKit(options.config);

  return {
    install(app: App) {
      app.provide(walrusKey, walrusKit);
    },
    walrusKit,
  };
}

export function useWalrusKit(): WalrusKit {
  const walrusKit = inject(walrusKey);
  if (!walrusKit) {
    throw new Error('useWalrusKit must be used within a Walrus plugin. Did you forget to install createWalrusPlugin?');
  }
  return walrusKit;
}
