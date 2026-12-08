const PHOTOS = "campaign-photos";

async function photoRequest<T>(
  operation: (store: IDBObjectStore) => IDBRequest<T>,
  mode: IDBTransactionMode,
): Promise<T> {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("flystic-game", 1);
    request.onupgradeneeded = () => request.result.createObjectStore(PHOTOS);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = db.transaction(PHOTOS, mode);
      const request = operation(transaction.objectStore(PHOTOS));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error ?? request.error);
    });
  } finally {
    db.close();
  }
}

export function savePhoto(userId: string, photoId: string, photo: Blob) {
  return photoRequest(
    (store) => store.put(photo, `${userId}:${photoId}`),
    "readwrite",
  );
}

export function getPhoto(
  userId: string,
  photoId: string,
): Promise<Blob | undefined> {
  return photoRequest((store) => store.get(`${userId}:${photoId}`), "readonly");
}

export function deletePhoto(userId: string, photoId: string) {
  return photoRequest(
    (store) => store.delete(`${userId}:${photoId}`),
    "readwrite",
  );
}
