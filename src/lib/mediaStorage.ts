// 媒体文件存储管理
interface MediaFile {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
  thumbnail?: string;
  createdAt: number;
}

interface MediaStorage {
  files: MediaFile[];
  totalSize: number;
}

const DB_NAME = 'WechatEditorDB';
const DB_VERSION = 1;
const STORE_NAME = 'mediaFiles';
const MAX_STORAGE_SIZE = 50 * 1024 * 1024; // 50MB

class MediaStorageManager {
  private db: IDBDatabase | null = null;

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          store.createIndex('createdAt', 'createdAt', { unique: false });
          store.createIndex('type', 'type', { unique: false });
        }
      };
    });
  }

  async saveFile(file: File, thumbnail?: string): Promise<MediaFile> {
    if (!this.db) await this.init();

    const id = this.generateId();
    const url = URL.createObjectURL(file);
    
    const mediaFile: MediaFile = {
      id,
      name: file.name,
      type: file.type,
      size: file.size,
      url,
      thumbnail,
      createdAt: Date.now()
    };

    // 检查存储空间
    const currentSize = await this.getTotalSize();
    if (currentSize + file.size > MAX_STORAGE_SIZE) {
      await this.cleanupOldFiles(file.size);
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      
      const request = store.add({
        ...mediaFile,
        fileData: file
      });

      request.onsuccess = () => resolve(mediaFile);
      request.onerror = () => reject(request.error);
    });
  }

  async getFile(id: string): Promise<MediaFile | null> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(id);

      request.onsuccess = () => {
        const result = request.result;
        if (result) {
          const { fileData, ...mediaFile } = result;
          resolve({
            ...mediaFile,
            url: URL.createObjectURL(fileData)
          });
        } else {
          resolve(null);
        }
      };
      request.onerror = () => reject(request.error);
    });
  }

  // 获取文件的base64格式（用于微信公众号复制）
  async getFileAsBase64(id: string): Promise<string | null> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(id);

      request.onsuccess = () => {
        const result = request.result;
        if (result && result.fileData) {
          const reader = new FileReader();
          reader.onload = () => {
            resolve(reader.result as string);
          };
          reader.onerror = () => reject(reader.error);
          reader.readAsDataURL(result.fileData);
        } else {
          resolve(null);
        }
      };
      request.onerror = () => reject(request.error);
    });
  }

  async getAllFiles(): Promise<MediaFile[]> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        const results = request.result.map((item: any) => {
          const { fileData, ...mediaFile } = item;
          return {
            ...mediaFile,
            url: URL.createObjectURL(fileData)
          };
        });
        resolve(results);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async deleteFile(id: string): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getTotalSize(): Promise<number> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        const totalSize = request.result.reduce((sum: number, item: any) => {
          return sum + (item.size || 0);
        }, 0);
        resolve(totalSize);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async cleanupOldFiles(requiredSpace: number): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const index = store.index('createdAt');
      const request = index.openCursor();

      let freedSpace = 0;
      const filesToDelete: string[] = [];

      request.onsuccess = (event) => {
        const cursor = (event.target as IDBRequest).result;
        if (cursor && freedSpace < requiredSpace) {
          filesToDelete.push(cursor.value.id);
          freedSpace += cursor.value.size || 0;
          cursor.continue();
        } else {
          // 删除旧文件
          Promise.all(
            filesToDelete.map(id => this.deleteFile(id))
          ).then(() => resolve()).catch(reject);
        }
      };
      request.onerror = () => reject(request.error);
    });
  }

  async clearAll(): Promise<void> {
    if (!this.db) await this.init();

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.clear();

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
  }

  // 获取存储使用情况
  async getStorageInfo(): Promise<{ used: number; total: number; percentage: number }> {
    const used = await this.getTotalSize();
    const total = MAX_STORAGE_SIZE;
    const percentage = Math.round((used / total) * 100);
    
    return { used, total, percentage };
  }
}

// 单例实例
export const mediaStorage = new MediaStorageManager();

// 导出类型
export type { MediaFile, MediaStorage };