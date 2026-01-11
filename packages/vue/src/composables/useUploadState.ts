// Copyright (c) Danny. Apache-2.0 License.

import { computed, type ComputedRef, type Ref } from 'vue';
import { useStore } from '@nanostores/vue';
import type { UploadStatus } from '@walrus-dapp-kit/core';
import { useWalrusKit } from '../plugin';

export interface UseUploadStateReturn {
  status: ComputedRef<UploadStatus>;
  progress: ComputedRef<number>;
  blobId: ComputedRef<string | null>;
  error: ComputedRef<Error | null>;
  startedAt: ComputedRef<number | null>;
  isUploading: Ref<boolean>;
  duration: Ref<number>;
}

/**
 * Composable to access the current upload state
 * Useful for showing global upload progress indicators
 */
export function useUploadState(): UseUploadStateReturn {
  const { stores } = useWalrusKit();

  const uploadState = useStore(stores.$uploadState);
  const isUploading = useStore(stores.$isUploading);
  const duration = useStore(stores.$uploadDuration);

  return {
    status: computed(() => uploadState.value.status),
    progress: computed(() => uploadState.value.progress),
    blobId: computed(() => uploadState.value.blobId),
    error: computed(() => uploadState.value.error),
    startedAt: computed(() => uploadState.value.startedAt),
    isUploading,
    duration,
  };
}
