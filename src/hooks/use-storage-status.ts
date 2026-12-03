import { useSyncExternalStore } from 'react';

import { getStorageStatus, subscribeStorageStatus, type StorageStatus } from '@/stores/storage';

/** Whether this browser is saving the learner's data, and if not, why. "saving" on the server. */
export function useStorageStatus(): StorageStatus {
  return useSyncExternalStore(subscribeStorageStatus, getStorageStatus, () => 'saving');
}
