// Copyright (c) Danny. Apache-2.0 License.

import { ref, watch, onUnmounted, type Ref } from 'vue';
import type { BlobStatusResult } from '@walrus-dapp-kit/core';
import { useWalrusKit } from '../plugin';

export interface UseBlobStatusOptions {
  /** Auto-fetch on mount (default: true) */
  enabled?: boolean;
  /** Polling interval in ms (default: null - no polling) */
  pollInterval?: number | null;
}

export interface UseBlobStatusReturn {
  /** The blob status result */
  status: Ref<BlobStatusResult | null>;
  /** Whether the status is being fetched */
  isLoading: Ref<boolean>;
  /** Error if fetch failed */
  error: Ref<Error | null>;
  /** Manually refetch the status */
  refetch: () => Promise<BlobStatusResult | null>;
}

/**
 * Composable to check the status of a blob on Walrus storage nodes.
 * Returns certification status, expiry epoch, and deletability.
 *
 * @example
 * ```vue
 * <script setup>
 * const { status, isLoading, error } = useBlobStatus(blobId);
 * </script>
 *
 * <template>
 *   <div v-if="status?.isCertified">
 *     Blob is certified, expires at epoch {{ status.endEpoch }}
 *   </div>
 * </template>
 * ```
 */
export function useBlobStatus(
  blobId: Ref<string | null> | string | null,
  options: UseBlobStatusOptions = {}
): UseBlobStatusReturn {
  const { enabled = true, pollInterval = null } = options;
  const { actions } = useWalrusKit();

  const status = ref<BlobStatusResult | null>(null);
  const isLoading = ref(false);
  const error = ref<Error | null>(null);

  let intervalId: ReturnType<typeof setInterval> | null = null;

  async function refetch(): Promise<BlobStatusResult | null> {
    const id = typeof blobId === 'string' ? blobId : blobId?.value;
    if (!id) return null;

    isLoading.value = true;
    error.value = null;

    try {
      const result = await actions.getBlobStatus({ blobId: id });
      status.value = result;
      return result;
    } catch (e) {
      const err = e instanceof Error ? e : new Error(String(e));
      error.value = err;
      return null;
    } finally {
      isLoading.value = false;
    }
  }

  // Watch for blobId changes
  const blobIdRef = typeof blobId === 'string' ? ref(blobId) : blobId;

  if (blobIdRef) {
    watch(
      () => blobIdRef.value,
      (newId) => {
        if (enabled && newId) {
          refetch();
        }
      },
      { immediate: enabled }
    );
  }

  // Setup polling
  if (pollInterval && enabled) {
    intervalId = setInterval(refetch, pollInterval);
  }

  // Cleanup on unmount
  onUnmounted(() => {
    if (intervalId) {
      clearInterval(intervalId);
    }
  });

  return {
    status,
    isLoading,
    error,
    refetch,
  };
}
