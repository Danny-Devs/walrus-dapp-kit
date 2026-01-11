// Copyright (c) Danny. Apache-2.0 License.

import { useEffect, useState, useCallback } from 'react';
import { useStore } from '@nanostores/react';
import { useWalrusKit } from '../provider';

export interface UseReadBlobOptions {
  /** Skip cache and fetch fresh */
  skipCache?: boolean;
  /** Auto-fetch on mount */
  enabled?: boolean;
}

export function useReadBlob(blobId: string | null, options: UseReadBlobOptions = {}) {
  const { skipCache = false, enabled = true } = options;
  const { stores, actions } = useWalrusKit();

  const [data, setData] = useState<Uint8Array | null>(null);
  const [error, setError] = useState<Error | null>(null);

  const activeReads = useStore(stores.$activeReads);
  const isLoading = blobId ? activeReads[blobId] ?? false : false;

  const refetch = useCallback(async () => {
    if (!blobId) return null;

    setError(null);
    try {
      const result = await actions.readBlob({ blobId, skipCache });
      setData(result);
      return result;
    } catch (e) {
      const err = e instanceof Error ? e : new Error(String(e));
      setError(err);
      return null;
    }
  }, [blobId, skipCache, actions]);

  useEffect(() => {
    if (enabled && blobId) {
      refetch();
    }
  }, [enabled, blobId, refetch]);

  return {
    data,
    isLoading,
    error,
    refetch,
  };
}
