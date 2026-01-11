// Copyright (c) Danny. Apache-2.0 License.

import { useStore } from '@nanostores/react';
import type { UploadStatus } from '@walrus-dapp-kit/core';
import { useWalrusKit } from '../provider';

export interface UseUploadStateReturn {
  status: UploadStatus;
  progress: number;
  blobId: string | null;
  error: Error | null;
  startedAt: number | null;
  isUploading: boolean;
  duration: number;
}

/**
 * Hook to access the current upload state
 * Useful for showing global upload progress indicators
 */
export function useUploadState(): UseUploadStateReturn {
  const { stores } = useWalrusKit();

  const uploadState = useStore(stores.$uploadState);
  const isUploading = useStore(stores.$isUploading);
  const duration = useStore(stores.$uploadDuration);

  return {
    ...uploadState,
    isUploading,
    duration,
  };
}
