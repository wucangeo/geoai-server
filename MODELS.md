# Model Cache Management

## Overview

This project uses AI models from Hugging Face that are automatically downloaded and cached locally. By default, models are cached in the `./models` directory.

## Model Cache Directory

The model cache directory is controlled by the following environment variables:

- `HF_HOME` - Root directory for all Hugging Face cache (recommended)
- `MODELS_CACHE_DIR` - Fallback cache directory

Default location: `./models` (relative to project root)

## Configuration

### Environment Variables (.env)

```env
# Model cache directory
MODELS_CACHE_DIR=./models
HF_HOME=./models

# Optional: Enable offline mode (use only cached models)
# TRANSFORMERS_OFFLINE=1
```

### Cache Configuration (src/config/model-load.config.ts)

The `getModelOptions()` function provides default caching options:

```typescript
export const defaultModelOptions = {
  // Local cache directory
  cache_dir: path.resolve(cacheDir),

  // Progress callback to monitor downloads
  progress_callback: (progress: any) => { ... },
};
```

## Models Used

The following models are used by this project:

| Task | Model ID | Size | Library |
|------|----------|------|---------|
| zero-shot-object-detection | `onnx-community/grounding-dino-tiny-ONNX` | ~70MB | @huggingface/transformers |
| mask-generation | `Xenova/slimsam-77-uniform` | ~130MB | @huggingface/transformers |
| object-detection | `geobase/WALDO30-yolov8m-640x640` | ~200MB | geoai |
| oriented-object-detection | `geobase/gghl-oriented-object-detection` | ~150MB | geoai |
| land-cover-classification | `geobase/sparsemask` | ~180MB | geoai |
| solar-panel-detection | `geobase/solar-panel-detection` | ~120MB | geoai |
| ship-detection | `geobase/ship-detection` | ~100MB | geoai |
| car-detection | `geobase/car-detection` | ~90MB | geoai |
| wetland-segmentation | `geobase/wetland-segmentation` | ~110MB | geoai |
| building-detection | `geobase/building-detection` | ~140MB | geoai |
| oil-storage-tank-detection | `geobase/oil-storage-tank-detection` | ~80MB | geoai |
| building-footprint-segmentation | `geobase/building-footprint-segmentation` | ~130MB | geoai |
| image-feature-extraction | `onnx-community/dinov3-vits16-pretrain-lvd1689m-ONNX` | ~90MB | @huggingface/transformers |

Total estimated download size: **~1.5GB**

## First-Time Setup

When you first run the server, models will be automatically downloaded from Hugging Face:

```bash
npm run start:dev
```

You will see progress indicators like:

```
[HFCacheConfig] Hugging Face models will be cached to: /path/to/geoai-server/models
[ModelDownload] grounding-dino-tiny-ONNX/model.onnx: 45%
[ModelDownload] grounding-dino-tiny-ONNX/model.onnx: completed
```

## Using Pre-Downloaded Models

If you want to distribute models with your project or use pre-downloaded models:

### Option 1: Download Models Separately

Use the Hugging Face CLI to download models:

```bash
# Install huggingface-cli
pip install huggingface-hub

# Download a specific model
huggingface-cli download onnx-community/grounding-dino-tiny-ONNX --local-dir ./models/grounding-dino-tiny-ONNX

# Download all models (see script below)
```

### Option 2: Run Server Once to Download All Models

Start the server with preload enabled (default):

```bash
npm run start:dev
```

Wait for all models to download, then stop the server with Ctrl+C.

### Option 3: Include Models in Project

If you want to commit models to your repository:

1. Uncomment the `# models/` line in `.gitignore`
2. Download models as described above
3. Commit the `./models` directory

**Note:** This is not recommended due to the large size (~1.5GB).

## Offline Mode

To use only cached models without internet access:

1. Download all models first (online)
2. Set environment variable:

```env
TRANSFORMERS_OFFLINE=1
```

3. Restart the server

The server will only use models already in the cache directory.

## Managing Cache

### Clear Model Cache

```bash
# Remove all cached models
rm -rf ./models

# Or remove specific model
rm -rf ./models/onnx-community/grounding-dino-tiny-ONNX
```

### Check Cache Size

```bash
# On macOS/Linux
du -sh ./models

# On Windows (PowerShell)
Get-ChildItem ./models -Recurse | Measure-Object -Property Length -Sum
```

## Troubleshooting

### "fetch failed" or "Model not found" Errors

1. Check your internet connection
2. Verify the cache directory path is correct
3. Check disk space (need ~2GB free)
4. Try clearing the cache and redownloading:

```bash
rm -rf ./models
npm run start:dev
```

### Models Not Loading

Check that Hugging Face environment variables are set correctly:

```bash
echo $HF_HOME
```

Should output: `/path/to/geoai-server/models`

### Slow Model Loading

- First load is always slow (downloading)
- Subsequent loads should be fast (from cache)
- Check that `HF_HOME` is pointing to a fast local disk
