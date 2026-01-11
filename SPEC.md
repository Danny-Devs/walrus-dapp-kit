# Walrus DappKit - Project Specification

## Overview

Framework-agnostic reactive hooks for Walrus decentralized blob storage on Sui. Provides developer-friendly abstractions over `@mysten/walrus` SDK with progress tracking, caching, and framework bindings.

## Status

| Component | Status | Progress |
|-----------|--------|----------|
| Core Package | Complete | 100% |
| React Package | Complete | 100% |
| Vue Package | Complete | 100% |
| Documentation | Complete | 100% |
| Examples | Not Started | 0% |
| Tests | Not Started | 0% |
| npm Publish | Not Started | 0% |

**Overall Progress: 60%**

## Architecture

```
@walrus-dapp-kit/core (nanostores - framework agnostic)
    |
    +-- @walrus-dapp-kit/react (React hooks)
    |
    +-- @walrus-dapp-kit/vue (Vue composables)
    |
    +-- @mysten/walrus (low-level SDK)
```

## Packages

### @walrus-dapp-kit/core
- `createWalrusKit(config)` - Factory function
- Stores: `$uploadState`, `$blobCache`, `$activeReads`, `$isUploading`, `$uploadDuration`
- Actions: `writeBlob`, `readBlob`, `clearCache`, `resetUploadState`

### @walrus-dapp-kit/react
- `WalrusProvider` - Context provider
- `useWalrusKit()` - Access kit instance
- `useWriteBlob()` - Upload with progress
- `useReadBlob(blobId)` - Read with caching
- `useUploadState()` - Global upload state

### @walrus-dapp-kit/vue
- `createWalrusPlugin()` - Vue plugin
- `useWalrusKit()` - Access kit instance
- `useWriteBlob()` - Upload with progress
- `useReadBlob(blobId)` - Read with caching
- `useUploadState()` - Global upload state

## Roadmap

### Phase 1: Core (Complete)
- [x] Basic writeBlob/readBlob actions
- [x] Progress tracking stores
- [x] Blob caching
- [x] React hooks
- [x] Vue composables

### Phase 2: Advanced Features (Next)
- [ ] `useBlobStatus` - Check blob certification status
- [ ] `useStorageCost` - Calculate storage costs before upload
- [ ] `useBlobFlow` - Multi-step upload flow management
- [ ] Unit tests with vitest

### Phase 3: Ecosystem
- [ ] Example apps (React demo, Vue demo)
- [ ] Svelte bindings
- [ ] Solid.js bindings
- [ ] npm publish

## Technical Decisions

1. **nanostores over Zustand/Pinia**: Framework-agnostic, tiny footprint (~1KB), official bindings for React/Vue
2. **Peer dependencies**: Users bring their own `@mysten/sui` and `@mysten/walrus`
3. **Apache-2.0 license**: Matches Mysten Labs SDKs
4. **pnpm workspaces**: Monorepo for all packages

## Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| @mysten/walrus | ^0.9.0 | Walrus SDK |
| @mysten/sui | ^1.45.0 | Sui SDK |
| nanostores | ^0.10.0 | State management |
| @nanostores/react | ^0.7.0 | React bindings |
| @nanostores/vue | ^0.10.0 | Vue bindings |

## Commands

```bash
pnpm install    # Install dependencies
pnpm build      # Build all packages
pnpm dev        # Watch mode
pnpm test       # Run tests
```

## Next Actions

1. Implement `useBlobStatus` hook (check if blob is certified)
2. Add unit tests for core actions
3. Create React demo app
4. Publish to npm

## Notes

- This project fills a gap in the Walrus ecosystem by providing DX improvements similar to what @mysten/dapp-kit provides for Sui
- Could potentially be contributed upstream to MystenLabs
