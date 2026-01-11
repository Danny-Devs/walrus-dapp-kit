// Copyright (c) Danny. Apache-2.0 License.

import type { Signer } from '@mysten/sui/cryptography';

export interface WriteBlobOptions {
  /** The data to upload (File, Blob, or Uint8Array) */
  data: File | Blob | Uint8Array;
  /** Number of epochs to store (default: 1) */
  epochs?: number;
  /** Whether the blob can be deleted (default: false) */
  deletable?: boolean;
  /** Signer for the transaction */
  signer: Signer;
}

export interface WriteBlobResult {
  blobId: string | null;
  success: boolean;
  error?: Error;
}

export interface ReadBlobOptions {
  blobId: string;
  /** Skip cache and fetch fresh (default: false) */
  skipCache?: boolean;
}

export interface StorageCostResult {
  /** Cost in MIST for storage */
  storageCost: bigint;
  /** Cost in MIST for write operation */
  writeCost: bigint;
  /** Total cost in MIST */
  totalCost: bigint;
  /** Cost in SUI (for display) */
  totalCostSui: string;
}

/** Blob status from Walrus storage nodes */
export type BlobStatusType = 'nonexistent' | 'invalid' | 'permanent' | 'deletable';

export interface BlobStatusResult {
  blobId: string;
  /** The type of blob status */
  type: BlobStatusType;
  /** Whether the blob is certified (only for permanent/deletable) */
  isCertified?: boolean;
  /** The epoch when the blob expires (only for permanent) */
  endEpoch?: number;
  /** The epoch when the blob was initially certified */
  initialCertifiedEpoch?: number | null;
  /** Whether the blob is deletable */
  deletable?: boolean;
}

export interface GetBlobStatusOptions {
  blobId: string;
}
