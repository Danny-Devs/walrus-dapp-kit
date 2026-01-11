// Copyright (c) Danny. Apache-2.0 License.
// Framework-agnostic stores using nanostores

import { atom, map, computed } from 'nanostores';
import type { WalrusClient } from '@mysten/walrus';

// Upload state for tracking blob writes
export type UploadStatus = 'idle' | 'encoding' | 'registering' | 'uploading' | 'certifying' | 'complete' | 'error';

export interface UploadState {
  status: UploadStatus;
  progress: number; // 0-100
  blobId: string | null;
  error: Error | null;
  startedAt: number | null;
}

// Blob cache for reads
export interface CachedBlob {
  data: Uint8Array;
  fetchedAt: number;
  blobId: string;
}

export function createStores(client: WalrusClient) {
  // Current upload state
  const $uploadState = map<UploadState>({
    status: 'idle',
    progress: 0,
    blobId: null,
    error: null,
    startedAt: null,
  });

  // Blob read cache (blobId -> cached data)
  const $blobCache = map<Record<string, CachedBlob>>({});

  // Active reads in progress
  const $activeReads = map<Record<string, boolean>>({});

  // Computed: is currently uploading?
  const $isUploading = computed($uploadState, (state) =>
    state.status !== 'idle' && state.status !== 'complete' && state.status !== 'error'
  );

  // Computed: upload duration
  const $uploadDuration = computed($uploadState, (state) => {
    if (!state.startedAt) return 0;
    if (state.status === 'complete' || state.status === 'error') {
      return Date.now() - state.startedAt;
    }
    return Date.now() - state.startedAt;
  });

  return {
    $uploadState,
    $blobCache,
    $activeReads,
    $isUploading,
    $uploadDuration,
  };
}

export type WalrusStores = ReturnType<typeof createStores>;
