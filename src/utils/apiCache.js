// src/utils/apiCache.js

// Simple in-memory cache using a Map
const cache = new Map();


const CACHE_TTL = 5 * 60 * 1000; // 5 menit dalam milidetik

export const apiCache = {
  get: (key) => {
    const cachedItem = cache.get(key);
    if (!cachedItem) {
      return null; // Cache miss
    }

    // Cek apakah cache sudah kedaluwarsa
    const isExpired = (Date.now() - cachedItem.timestamp) > CACHE_TTL;
    if (isExpired) {
      cache.delete(key);
      return null; // Cache expired
    }

    return cachedItem.data; // Cache hit
  },

  
  set: (key, data) => {
    const item = {
      data: data,
      timestamp: Date.now(),
    };
    cache.set(key, item);
  },

 
  invalidate: (key) => {
    cache.delete(key);
  },

  
  invalidatePrefix: (prefix) => {
    let count = 0;
    for (const key of cache.keys()) {
      if (key.startsWith(prefix)) {
        cache.delete(key);
        count++;
      }
    }
  },

  
  clear: () => {
    cache.clear();
  }
};