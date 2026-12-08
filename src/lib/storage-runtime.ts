/** Workers have a request-local virtual filesystem, not a persistent Node volume. */
export function isWorkerRuntime() {
  return process.env.CAMVAN_WORKERS === "1" || globalThis.navigator?.userAgent === "Cloudflare-Workers";
}

export const persistentStorageRequired = "Thao tác này cần kho lưu trữ bền vững. Hãy dùng bản quản trị trên máy chủ Node.js có bộ nhớ lưu trữ.";
