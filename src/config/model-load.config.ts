/**
 * Model Loading Configuration
 *
 * Centralizes model loading options for @huggingface/transformers
 * Ensures models are loaded from local cache when available
 */

import path from 'path';

// Get models cache directory from HF_HOME or default to ./models
const cacheDir = process.env.HF_HOME || process.env.MODELS_CACHE_DIR || './models';

/**
 * Default model loading options that will be used for all transformers models
 */
export const defaultModelOptions = {
  // Local model path - if you want to load models from a specific local directory
  // local_files_only: true,  // Uncomment to use only cached models

  // Cache directory - where models are stored
  cache_dir: path.resolve(cacheDir),

  // Progress callback to monitor download progress
  progress_callback: (progress: any) => {
    if (progress.status === 'progress') {
      const percent = ((progress.progress || 0) * 100).toFixed(0);
      console.log(`[ModelDownload] ${progress.file}: ${percent}%`);
    } else if (progress.status === 'done') {
      console.log(`[ModelDownload] ${progress.file} completed`);
    }
  },
};

/**
 * Get model loading options with optional overrides
 */
export function getModelOptions(overrides?: Record<string, any>): Record<string, any> {
  return {
    ...defaultModelOptions,
    ...overrides,
  };
}

/**
 * Get cache directory path
 */
export function getCacheDir(): string {
  return path.resolve(cacheDir);
}
