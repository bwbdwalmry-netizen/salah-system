import { AppData } from '../types';
import { downloadTextFile } from './format';

const IDB_NAME = 'sijilat_local_laptop_db';
const IDB_VERSION = 1;
const SNAPSHOT_STORE = 'snapshots';
const HANDLE_STORE = 'handles';
const MAX_SNAPSHOTS = 15;

export interface LocalSnapshot {
  id: string;
  createdAt: string; // ISO string
  label: string;
  accountCount: number;
  txCount: number;
  sizeBytes: number;
  data: AppData;
}

export interface SaveToLaptopResult {
  method: 'directory' | 'file' | 'download';
  filename: string;
  folderName?: string;
}

type DirectoryPickerWindow = Window & {
  showDirectoryPicker?: (opts?: { mode?: 'read' | 'readwrite' }) => Promise<FileSystemDirectoryHandle>;
  showSaveFilePicker?: (opts?: {
    suggestedName?: string;
    types?: Array<{ description: string; accept: Record<string, string[]> }>;
  }) => Promise<FileSystemFileHandle>;
};

export function supportsFileSystemAccess(): boolean {
  const w = window as DirectoryPickerWindow;
  return typeof w.showDirectoryPicker === 'function' || typeof w.showSaveFilePicker === 'function';
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, IDB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(SNAPSHOT_STORE)) {
        db.createObjectStore(SNAPSHOT_STORE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(HANDLE_STORE)) {
        db.createObjectStore(HANDLE_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

/* -------------------- IndexedDB Auto-Snapshots -------------------- */
export async function listLocalSnapshots(): Promise<LocalSnapshot[]> {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(SNAPSHOT_STORE, 'readonly');
      const store = tx.objectStore(SNAPSHOT_STORE);
      const req = store.getAll();
      req.onsuccess = () => {
        const list = (req.result as LocalSnapshot[]) || [];
        list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        resolve(list);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function saveLocalSnapshot(data: AppData, label: string): Promise<LocalSnapshot | null> {
  try {
    const db = await openDb();
    const json = JSON.stringify(data);
    const snapshot: LocalSnapshot = {
      id: `snap-${Date.now()}`,
      createdAt: new Date().toISOString(),
      label,
      accountCount: data.accounts.length,
      txCount: data.transactions.length,
      sizeBytes: new Blob([json]).size,
      data,
    };

    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(SNAPSHOT_STORE, 'readwrite');
      tx.objectStore(SNAPSHOT_STORE).put(snapshot);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });

    // Trim old snapshots beyond MAX_SNAPSHOTS
    const all = await listLocalSnapshots();
    if (all.length > MAX_SNAPSHOTS) {
      const toDelete = all.slice(MAX_SNAPSHOTS);
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(SNAPSHOT_STORE, 'readwrite');
        const store = tx.objectStore(SNAPSHOT_STORE);
        toDelete.forEach((s) => store.delete(s.id));
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    }

    return snapshot;
  } catch {
    return null;
  }
}

export async function deleteLocalSnapshot(id: string): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(SNAPSHOT_STORE, 'readwrite');
      tx.objectStore(SNAPSHOT_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore
  }
}

/* -------------------- Laptop Folder Handle Storage -------------------- */
export async function getStoredDirectoryHandle(): Promise<FileSystemDirectoryHandle | null> {
  try {
    const db = await openDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(HANDLE_STORE, 'readonly');
      const req = tx.objectStore(HANDLE_STORE).get('backupDir');
      req.onsuccess = () => resolve((req.result as FileSystemDirectoryHandle) || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function saveStoredDirectoryHandle(handle: FileSystemDirectoryHandle | null): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(HANDLE_STORE, 'readwrite');
      const store = tx.objectStore(HANDLE_STORE);
      if (handle) {
        store.put(handle, 'backupDir');
      } else {
        store.delete('backupDir');
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore
  }
}

export function buildBackupFilename(): string {
  const now = new Date();
  const date = now.toISOString().slice(0, 10);
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `sijilat_backup_${date}_${hh}-${mm}.json`;
}

async function writeJsonToDirectory(
  dirHandle: FileSystemDirectoryHandle,
  filename: string,
  jsonContent: string
): Promise<boolean> {
  try {
    const handleWithPerm = dirHandle as FileSystemDirectoryHandle & {
      queryPermission?: (opts: { mode: 'readwrite' }) => Promise<PermissionState>;
      requestPermission?: (opts: { mode: 'readwrite' }) => Promise<PermissionState>;
    };
    if (handleWithPerm.queryPermission) {
      let state = await handleWithPerm.queryPermission({ mode: 'readwrite' });
      if (state !== 'granted' && handleWithPerm.requestPermission) {
        state = await handleWithPerm.requestPermission({ mode: 'readwrite' });
      }
      if (state !== 'granted') return false;
    }

    // Write timestamped snapshot file + latest copy in the chosen laptop folder
    const fileHandle = await dirHandle.getFileHandle(filename, { create: true });
    const writable = await fileHandle.createWritable();
    await writable.write(jsonContent);
    await writable.close();

    const latestHandle = await dirHandle.getFileHandle('sijilat_latest.json', { create: true });
    const latestWritable = await latestHandle.createWritable();
    await latestWritable.write(jsonContent);
    await latestWritable.close();

    return true;
  } catch {
    return false;
  }
}

/**
 * Prompts the user to pick a folder on their laptop for direct local backups.
 * Returns null if cancelled or blocked by iframe/browser policy.
 */
export async function pickLaptopBackupFolder(): Promise<FileSystemDirectoryHandle | null> {
  const w = window as DirectoryPickerWindow;
  if (typeof w.showDirectoryPicker !== 'function') return null;
  try {
    const handle = await w.showDirectoryPicker({ mode: 'readwrite' });
    await saveStoredDirectoryHandle(handle);
    return handle;
  } catch {
    return null;
  }
}

/**
 * Saves backup directly to the user's laptop:
 * 1. If a linked folder handle exists with permission -> writes timestamped file + sijilat_latest.json directly into it.
 * 2. Else tries showSaveFilePicker (Save As dialog on laptop).
 * 3. Else falls back to standard file download into the laptop's Downloads folder.
 */
export async function saveBackupToLaptop(
  data: AppData,
  existingFolder?: FileSystemDirectoryHandle | null,
  forceSaveDialog = false
): Promise<SaveToLaptopResult> {
  const filename = buildBackupFilename();
  const jsonContent = JSON.stringify(data, null, 2);

  if (!forceSaveDialog && existingFolder) {
    const ok = await writeJsonToDirectory(existingFolder, filename, jsonContent);
    if (ok) {
      return {
        method: 'directory',
        filename,
        folderName: existingFolder.name,
      };
    }
  }

  const w = window as DirectoryPickerWindow;
  if (typeof w.showSaveFilePicker === 'function') {
    try {
      const fileHandle = await w.showSaveFilePicker({
        suggestedName: filename,
        types: [
          {
            description: 'JSON Backup File',
            accept: { 'application/json': ['.json'] },
          },
        ],
      });
      const writable = await fileHandle.createWritable();
      await writable.write(jsonContent);
      await writable.close();
      return {
        method: 'file',
        filename: fileHandle.name || filename,
      };
    } catch (err) {
      // If user explicitly cancelled the dialog, rethrow so caller knows not to force download
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
      // Otherwise (e.g. iframe security restriction), fall through to download
    }
  }

  downloadTextFile(filename, jsonContent, 'application/json;charset=utf-8');
  return {
    method: 'download',
    filename,
  };
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}
