// Copyright (c) Danny. Apache-2.0 License.
// Main entry point - creates the WalrusKit instance

import { WalrusClient, type WalrusClientConfig } from '@mysten/walrus';
import { SuiClient, getFullnodeUrl } from '@mysten/sui/client';
import { createStores, type WalrusStores } from './stores';
import { createActions, type WalrusActions } from './actions';

export interface WalrusKitConfig {
  /** Network to connect to */
  network: 'mainnet' | 'testnet';
  /** Optional custom Walrus client config */
  walrusConfig?: Partial<WalrusClientConfig>;
  /** Optional custom SuiClient */
  suiClient?: SuiClient;
}

export interface WalrusKit {
  /** The underlying Walrus client */
  client: WalrusClient;
  /** The underlying Sui client */
  suiClient: SuiClient;
  /** Reactive stores (nanostores) */
  stores: WalrusStores;
  /** Actions to modify state */
  actions: WalrusActions;
  /** Network configuration */
  network: 'mainnet' | 'testnet';
}

export function createWalrusKit(config: WalrusKitConfig): WalrusKit {
  const { network, walrusConfig, suiClient: providedSuiClient } = config;

  // Create Sui client if not provided
  const suiClient = providedSuiClient ?? new SuiClient({
    url: getFullnodeUrl(network),
  });

  // Extract non-conflicting options from walrusConfig
  const {
    suiClient: _ignoredClient,
    suiRpcUrl: _ignoredRpcUrl,
    ...restWalrusConfig
  } = walrusConfig ?? {};

  // Create Walrus client - always use suiClient, never suiRpcUrl
  const client = new WalrusClient({
    network,
    suiClient,
    ...restWalrusConfig,
  });

  // Create stores
  const stores = createStores(client);

  // Create actions
  const actions = createActions(client, stores);

  return {
    client,
    suiClient,
    stores,
    actions,
    network,
  };
}
