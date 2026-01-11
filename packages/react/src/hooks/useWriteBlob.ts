// Copyright (c) Danny. Apache-2.0 License.

import { useCallback } from 'react';
import { useStore } from '@nanostores/react';
import type { WriteBlobOptions, WriteBlobResult, UploadStatus } from '@walrus-dapp-kit/core';
import { useWalrusKit } from '../provider';

export interface UseWriteBlobReturn {
  writeBlob: (options: WriteBlobOptions) => Promise<WriteBlobResult>;
  reset: () => void;
  isWriting: boolean;
  status: UploadStatus;
  progress: number;
  blobId: string | null;
  error: Error | null;
}

export function useWriteBlob(): UseWriteBlobReturn {
  const { stores, actions } = useWalrusKit();

  const uploadState = useStore(stores.$uploadState);
  const isWriting = useStore(stores.$isUploading);

  const writeBlob = useCallback(
    async (options: WriteBlobOptions) => {
      return actions.writeBlob(options);
    },
    [actions]
  );

  const reset = useCallback(() => {
    actions.resetUploadState();
  }, [actions]);

  return {
    writeBlob,
    reset,
    isWriting,
    status: uploadState.status,
    progress: uploadState.progress,
    blobId: uploadState.blobId,
    error: uploadState.error,
  };
}
