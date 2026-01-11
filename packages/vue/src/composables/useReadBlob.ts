// Copyright (c) Danny. Apache-2.0 License.

import { ref, watch, computed, type Ref } from 'vue';
import { useStore } from '@nanostores/vue';
import { useWalrusKit } from '../plugin';

export interface UseReadBlobOptions {
  /** Skip cache and fetch fresh */
  skipCache?: boolean;
  /** Auto-fetch on mount */
  enabled?: boolean;
}

export function useReadBlob(
  blobId: Ref<string | null> | string | null,
  options: UseReadBlobOptions = {}
) {
  const { skipCache = false, enabled = true } = options;
  const { stores, actions } = useWalrusKit();

  const data = ref<Uint8Array | null>(null);
  const error = ref<Error | null>(null);

  const activeReads = useStore(stores.$activeReads);

  const resolvedBlobId = computed(() =>
    typeof blobId === 'string' || blobId === null ? blobId : blobId.value
  );

  const isLoading = computed(() =>
    resolvedBlobId.value ? activeReads.value[resolvedBlobId.value] ?? false : false
  );

  async function refetch() {
    const id = resolvedBlobId.value;
    if (!id) return null;

    error.value = null;
    try {
      const result = await actions.readBlob({ blobId: id, skipCache });
      data.value = result;
      return result;
    } catch (e) {
      error.value = e instanceof Error ? e : new Error(String(e));
      return null;
    }
  }

  // Auto-fetch when blobId changes
  watch(
    resolvedBlobId,
    (newId) => {
      if (enabled && newId) {
        refetch();
      }
    },
    { immediate: true }
  );

  return {
    data,
    isLoading,
    error,
    refetch,
  };
}
