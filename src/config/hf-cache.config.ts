/**
 * Hugging Face Transformers Cache Configuration
 *
 * This configures the local cache directory for Hugging Face models.
 * Models will be stored locally instead of being downloaded every time.
 */

import path from 'path';

// Get the models cache directory from environment variable or use default
const MODELS_CACHE_DIR = process.env.MODELS_CACHE_DIR || './models';

// Set Hugging Face cache environment variables
export function configureHFCache(): void {
  // Set HF_ENDPOINT to use mirror (if configured in .env)
  // This only affects this project, not system-wide
  if (process.env.HF_ENDPOINT) {
    process.env.HF_ENDPOINT = process.env.HF_ENDPOINT;
    console.log(`[HFCacheConfig] Using Hugging Face mirror: ${process.env.HF_ENDPOINT}`);
  }

  // Set HF_HOME to point to our local models directory
  // This is where @huggingface/transformers will cache downloaded models
  process.env.HF_HOME = path.resolve(MODELS_CACHE_DIR);

  // Alternative: Use HUGGINGFACE_HUB_CACHE for newer versions
  process.env.HUGGINGFACE_HUB_CACHE = path.resolve(MODELS_CACHE_DIR);

  // Optional: Enable local-only mode (will fail if model not in cache)
  // Uncomment the line below to enforce using only local models
  // process.env.TRANSFORMERS_OFFLINE = '1';

  console.log(`[HFCacheConfig] Hugging Face models will be cached to: ${process.env.HF_HOME}`);
}

// Export the cache directory path for reference
export const MODELS_CACHE_PATH = path.resolve(MODELS_CACHE_DIR);