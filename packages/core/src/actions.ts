// Copyright (c) Danny. Apache-2.0 License.
// Actions that modify stores - framework agnostic

import type { WalrusClient } from '@mysten/walrus';
import type { WalrusStores, UploadStatus } from './stores';
import type { WriteBlobOptions, WriteBlobResult, ReadBlobOptions, GetBlobStatusOptions, BlobStatusResult } from './types';

export function createActions(client: WalrusClient, stores: WalrusStores) {
  const { $uploadState, $blobCache, $activeReads } = stores;

  function updateUploadStatus(status: UploadStatus, progress?: number) {
    $uploadState.setKey('status', status);
    if (progress !== undefined) {
      $uploadState.setKey('progress', progress);
    }
  }

  async function writeBlob(options: WriteBlobOptions): Promise<WriteBlobResult> {
    const { data, epochs = 1, deletable = false, signer } = options;

    // Reset state
    $uploadState.set({
      status: 'encoding',
      progress: 0,
      blobId: null,
      error: null,
      startedAt: Date.now(),
    });

    try {
      // Step 1: Encode (erasure coding)
      updateUploadStatus('encoding', 10);

      // Step 2: Register on-chain
      updateUploadStatus('registering', 30);

      // Step 3: Upload to storage nodes
      updateUploadStatus('uploading', 50);

      // Use the Walrus client to write
      const result = await client.writeBlob({
        blob: data instanceof Uint8Array ? data : new Uint8Array(await data.arrayBuffer()),
        deletable,
        epochs,
        signer,
      });

      // Step 4: Certify
      updateUploadStatus('certifying', 90);

      // Complete
      $uploadState.set({
        status: 'complete',
        progress: 100,
        blobId: result.blobId,
        error: null,
        startedAt: $uploadState.get().startedAt,
      });

      return {
        blobId: result.blobId,
        success: true,
      };
    } catch (error) {
      $uploadState.set({
        status: 'error',
        progress: 0,
        blobId: null,
        error: error instanceof Error ? error : new Error(String(error)),
        startedAt: $uploadState.get().startedAt,
      });

      return {
        blobId: null,
        success: false,
        error: error instanceof Error ? error : new Error(String(error)),
      };
    }
  }

  async function readBlob(options: ReadBlobOptions): Promise<Uint8Array | null> {
    const { blobId, skipCache = false } = options;

    // Check cache first
    if (!skipCache) {
      const cached = $blobCache.get()[blobId];
      if (cached) {
        return cached.data;
      }
    }

    // Mark as loading
    $activeReads.setKey(blobId, true);

    try {
      const data = await client.readBlob({ blobId });

      // Cache the result
      $blobCache.setKey(blobId, {
        data,
        fetchedAt: Date.now(),
        blobId,
      });

      return data;
    } catch (error) {
      console.error(`Failed to read blob ${blobId}:`, error);
      return null;
    } finally {
      $activeReads.setKey(blobId, false);
    }
  }

  function clearCache(blobId?: string) {
    if (blobId) {
      const cache = { ...$blobCache.get() };
      delete cache[blobId];
      $blobCache.set(cache);
    } else {
      $blobCache.set({});
    }
  }

  function resetUploadState() {
    $uploadState.set({
      status: 'idle',
      progress: 0,
      blobId: null,
      error: null,
      startedAt: null,
    });
  }

  /**
   * Get the status of a blob from storage nodes
   * Returns certified status, expiry epoch, and deletability
   */
  async function getBlobStatus(options: GetBlobStatusOptions): Promise<BlobStatusResult> {
    const { blobId } = options;

    const status = await client.getVerifiedBlobStatus({ blobId });

    // Transform the raw status into our simplified format
    const result: BlobStatusResult = {
      blobId,
      type: status.type,
    };

    if (status.type === 'permanent') {
      result.isCertified = status.isCertified;
      result.endEpoch = status.endEpoch;
      result.initialCertifiedEpoch = status.initialCertifiedEpoch;
      result.deletable = false;
    } else if (status.type === 'deletable') {
      result.isCertified = true; // Deletable blobs are always certified
      result.initialCertifiedEpoch = status.initialCertifiedEpoch;
      result.deletable = true;
    }

    return result;
  }

  return {
    writeBlob,
    readBlob,
    clearCache,
    resetUploadState,
    getBlobStatus,
  };
}

export type WalrusActions = ReturnType<typeof createActions>;
