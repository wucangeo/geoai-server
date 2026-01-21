import { Injectable } from "@nestjs/common";
import { aiConfig } from "@/config/ai.config";

interface CacheEntry<T> {
  value: T;
  expiry: number;
}

@Injectable()
export class CacheService {
  private cache: Map<string, CacheEntry<any>> = new Map();
  private readonly tilesTTL: number = aiConfig.cacheTTL.tiles;
  private readonly resultsTTL: number = aiConfig.cacheTTL.results;

  /**
   * Set a value in the cache
   * @param key Cache key
   * @param value Value to cache
   * @param ttl Time to live in milliseconds (optional)
   */
  set<T>(key: string, value: T, ttl?: number): void {
    const expiry = Date.now() + (ttl || this.tilesTTL);
    this.cache.set(key, { value, expiry });
  }

  /**
   * Get a value from the cache
   * @param key Cache key
   * @returns Cached value or null if expired/not found
   */
  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) {
      return null;
    }

    if (Date.now() > entry.expiry) {
      this.cache.delete(key);
      return null;
    }

    return entry.value;
  }

  /**
   * Delete a value from the cache
   * @param key Cache key
   */
  delete(key: string): void {
    this.cache.delete(key);
  }

  /**
   * Clear all cached values
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * Remove expired entries from the cache
   */
  cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.expiry) {
        this.cache.delete(key);
      }
    }
  }

  /**
   * Get cache statistics
   */
  getStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()),
    };
  }

  /**
   * Set a tile image in cache (uses tiles TTL)
   */
  setTile<T>(key: string, value: T): void {
    this.set(key, value, this.tilesTTL);
  }

  /**
   * Get a tile image from cache
   */
  getTile<T>(key: string): T | null {
    return this.get<T>(key);
  }

  /**
   * Set an inference result in cache (uses results TTL)
   */
  setResult<T>(key: string, value: T): void {
    this.set(key, value, this.resultsTTL);
  }

  /**
   * Get an inference result from cache
   */
  getResult<T>(key: string): T | null {
    return this.get<T>(key);
  }
}
