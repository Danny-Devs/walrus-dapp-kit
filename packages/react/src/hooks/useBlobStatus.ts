// Copyright (c) Danny. Apache-2.0 License.

import { useEffect, useState, useCallback } from 'react';
import type { BlobStatusResult } from '@walrus-dapp-kit/core';
import { useWalrusKit } from '../provider';

export interface UseBlobStatusOptions {
  /** Auto-fetch on mount (default: true) */
  enabled?: boolean;
  /** Polling interval in ms (default: null - no polling) */
  pollInterval?: number | null;
}

export interface UseBlobStatusReturn {
  /** The blob status result */
  status: BlobStatusResult | null;
  /** Whether the status is being fetched */
  isLoading: boolean;
  /** Error if fetch failed */
  error: Error | null;
  /** Manually refetch the status */
  refetch: () => Promise<BlobStatusResult | null>;
}

/**
 * Hook to check the status of a blob on Walrus storage nodes.
 * Returns certification status, expiry epoch, and deletability.
 *
 * @example
 * ```tsx
 * const { status, isLoading, error } = useBlobStatus(blobId);
 *
 * if (status?.isCertified) {
 *   console.log('Blob is certified, expires at epoch', status.endEpoch);
 * }
 * ```
 */
export function useBlobStatus(
  blobId: string | null,
  options: UseBlobStatusOptions = {}
): UseBlobStatusReturn {
  const { enabled = true, pollInterval = null } = options;
  const { actions } = useWalrusKit();

  const [status, setStatus] = useState<BlobStatusResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const refetch = useCallback(async () => {
    if (!blobId) return null;

    setIsLoading(true);
    setError(null);

    try {
      const result = await actions.getBlobStatus({ blobId });
      setStatus(result);
      return result;
    } catch (e) {
      const err = e instanceof Error ? e : new Error(String(e));
      setError(err);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [blobId, actions]);

  // Initial fetch
  useEffect(() => {
    if (enabled && blobId) {
      refetch();
    }
  }, [enabled, blobId, refetch]);

  // Polling
  useEffect(() => {
    if (!enabled || !blobId || !pollInterval) return;

    const intervalId = setInterval(refetch, pollInterval);
    return () => clearInterval(intervalId);
  }, [enabled, blobId, pollInterval, refetch]);

  return {
    status,
    isLoading,
    error,
    refetch,
  };
}
