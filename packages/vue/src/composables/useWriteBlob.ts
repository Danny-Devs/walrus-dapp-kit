// Copyright (c) Danny. Apache-2.0 License.

import { computed, type ComputedRef, type Ref } from 'vue';
import { useStore } from '@nanostores/vue';
import type { WriteBlobOptions, WriteBlobResult, UploadStatus } from '@walrus-dapp-kit/core';
import { useWalrusKit } from '../plugin';

export interface UseWriteBlobReturn {
  writeBlob: (options: WriteBlobOptions) => Promise<WriteBlobResult>;
  reset: () => void;
  isWriting: Ref<boolean>;
  status: ComputedRef<UploadStatus>;
  progress: ComputedRef<number>;
  blobId: ComputedRef<string | null>;
  error: ComputedRef<Error | null>;
}

export function useWriteBlob(): UseWriteBlobReturn {
  const { stores, actions } = useWalrusKit();

  const uploadState = useStore(stores.$uploadState);
  const isWriting = useStore(stores.$isUploading);

  async function writeBlob(options: WriteBlobOptions) {
    return actions.writeBlob(options);
  }

  function reset() {
    actions.resetUploadState();
  }

  return {
    writeBlob,
    reset,
    isWriting,
    status: computed(() => uploadState.value.status),
    progress: computed(() => uploadState.value.progress),
    blobId: computed(() => uploadState.value.blobId),
    error: computed(() => uploadState.value.error),
  };
}
