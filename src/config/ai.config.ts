export interface AIConfig {
  modelsCacheDir: string;
  defaultZoomLevel: number;
  maxTiles: number;
  chunkSize: number;
  cacheTTL: {
    tiles: number;      // 瓦片缓存 TTL (ms)
    results: number;    // 推理结果缓存 TTL (ms)
  };
}

export const aiConfig: AIConfig = {
  modelsCacheDir: process.env.MODELS_CACHE_DIR || './models',
  defaultZoomLevel: 18,
  maxTiles: 100,
  chunkSize: 25,
  cacheTTL: {
    tiles: 60 * 60 * 1000,      // 1 hour
    results: 30 * 60 * 1000,    // 30 minutes
  },
};
