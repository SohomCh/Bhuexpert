interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

export class AmenityCache {
  private cache = new Map<string, CacheEntry<any>>();
  private defaultTTL = 24 * 60 * 60 * 1000; // 24 hours

  private generateKey(propertyId: string, amenityType: string): string {
    return `${propertyId}:${amenityType}`;
  }

  async get<T>(propertyId: string, amenityType: string): Promise<T | null> {
    const key = this.generateKey(propertyId, amenityType);
    const entry = this.cache.get(key);

    if (!entry) {
      return null;
    }

    const now = Date.now();
    if (now - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return null;
    }

    return entry.data;
  }

  async set<T>(
    propertyId: string, 
    amenityType: string, 
    data: T, 
    ttl: number = this.defaultTTL
  ): Promise<void> {
    const key = this.generateKey(propertyId, amenityType);
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    });
  }

  async clear(propertyId: string): Promise<void> {
    const keysToDelete = Array.from(this.cache.keys()).filter(key => 
      key.startsWith(`${propertyId}:`)
    );
    
    keysToDelete.forEach(key => this.cache.delete(key));
  }

  async clearAll(): Promise<void> {
    this.cache.clear();
  }
}

export const amenityCache = new AmenityCache();
