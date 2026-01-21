# GeoAI Server

Server-side GeoAI library powered by NestJS. Provides REST API for geospatial AI analysis tasks.

## Features

- **13 AI Tasks**: Object detection, segmentation, classification, feature extraction, and more
- **Map Providers**: ESRI, Geobase, Mapbox, Sentinel
- **Task Chaining**: Support for chaining multiple tasks (e.g., detection → segmentation)
- **Chunk Processing**: Automatically split large areas into smaller chunks for processing
- **Memory Caching**: Tile images and inference results caching
- **Model Preloading**: All models loaded on server startup

## Installation

```bash
npm install
npm run start:dev
```

## Environment Variables

Create a `.env` file in the project root:

```env
PORT=3000
MAPBOX_API_KEY=your_mapbox_key
GEOBASE_API_KEY=your_geobase_key
MODELS_CACHE_DIR=./models
```

## API Endpoints

### Single Task Inference
```bash
POST /api/inference
```

Request body:
```json
{
  "task": "object-detection",
  "provider": {
    "provider": "esri"
  },
  "input": {
    "polygon": { ... },
    "classLabel": "car"
  },
  "postProcessing": {
    "confidence": 0.9
  },
  "mapSource": {
    "zoomLevel": 18
  }
}
```

Response:
```json
{
  "success": true,
  "data": {
    "detections": { ... }
  },
  "metadata": {
    "task": "object-detection",
    "modelId": "geobase/WALDO30-yolov8m-640x640",
    "inferenceTime": 1234
  }
}
```

### Chained Inference
```bash
POST /api/inference/chain
```

Request body:
```json
{
  "tasks": [
    { "task": "zero-shot-object-detection", "modelId": "custom-model-id" },
    { "task": "mask-generation" }
  ],
  "provider": {
    "provider": "esri"
  },
  "input": {
    "polygon": { ... },
    "text": "Find aircraft"
  }
}
```

### Available Tasks
```bash
GET /api/inference/tasks
```

### Available Models
```bash
GET /api/inference/models
```

### Health Check
```bash
GET /api/inference/health
```

## Supported Tasks

| Task | Description | Input |
|------|-------------|-------|
| `object-detection` | Detect objects (vehicles, buildings, etc.) | polygon, confidence |
| `zero-shot-object-detection` | Detect objects with custom labels | polygon, text, threshold |
| `mask-generation` | Generate masks from points or boxes | polygon, input (points/boxes) |
| `oriented-object-detection` | Detect oriented/rotated objects | polygon, confidence |
| `land-cover-classification` | Classify land use | polygon, minArea |
| `solar-panel-detection` | Detect solar panels | polygon |
| `ship-detection` | Detect ships | polygon |
| `car-detection` | Detect cars | polygon |
| `wetland-segmentation` | Segment wetland areas | polygon |
| `building-detection` | Detect buildings | polygon |
| `oil-storage-tank-detection` | Detect oil tanks | polygon, confidenceThreshold, nmsThreshold |
| `building-footprint-segmentation` | Extract building footprints | polygon, minArea |
| `image-feature-extraction` | Extract visual features | polygon |

## Map Providers

### ESRI (No API Key Required)
- Default: World Imagery
- Good for general purpose satellite imagery

### Geobase
- Requires: API key
- Supports COG (Cloud Optimized GeoTIFF) imagery

### Mapbox
- Requires: API key
- Supports multiple map styles

### Sentinel
- Requires: API key
- Coming soon

## Usage Examples

### Using curl

```bash
# Object detection
curl -X POST http://localhost:3000/api/inference \
  -H "Content-Type: application/json" \
  -d '{
    "task": "object-detection",
    "provider": { "provider": "esri" },
    "input": {
      "polygon": {
        "type": "Feature",
        "geometry": {
          "type": "Polygon",
          "coordinates": [[
            [-122.419, 37.776],
            [-122.419, 37.775],
            [-122.418, 37.775]
          ]]
        }
      }
    }
  }'

# Zero-shot detection
curl -X POST http://localhost:3000/api/inference \
  -H "Content-Type: application/json" \
  -d '{
    "task": "zero-shot-object-detection",
    "provider": { "provider": "esri" },
    "input": {
      "polygon": { ... },
      "text": "Find all aircraft"
    }
  }'

# Get available tasks
curl http://localhost:3000/api/inference/tasks

# Health check
curl http://localhost:3000/api/inference/health
```

### Using JavaScript/Fetch

```javascript
// Single task inference
const response = await fetch('http://localhost:3000/api/inference', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    task: 'object-detection',
    provider: { provider: 'esri' },
    input: {
      polygon: { ... }
    }
  }),
});

const result = await response.json();

// Chained inference
const chainResponse = await fetch('http://localhost:3000/api/inference/chain', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    tasks: [
      { task: 'zero-shot-object-detection' },
      { task: 'mask-generation' }
    ],
    provider: { provider: 'esri' },
    input: {
      polygon: { ... },
      text: 'Find all aircraft'
    }
  }),
});

const chainResult = await chainResponse.json();
```

### Using TypeScript

```typescript
import { InferenceRequestDto } from './inference/dto/inference-request.dto';

const request: InferenceRequestDto = {
  task: 'object-detection',
  provider: { provider: 'esri' },
  input: {
    polygon: geoJsonPolygon,
    postProcessing: { confidence: 0.9 }
  },
};

const response = await fetch('http://localhost:3000/api/inference', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(request),
});

const result = await response.json();
```

## Development

```bash
# Start development server
npm run start:dev

# Build for production
npm run build

# Start production server
npm run start:prod

# Run tests
npm test
npm run test:coverage

# Lint code
npm run lint
```

## Project Structure

```
src/
├── main.ts                          # Application entry point
├── app.module.ts                     # Root module
├── config/
│   └── ai.config.ts                # AI configuration
├── common/
│   ├── cache/
│   │   └── cache.service.ts        # In-memory caching service
│   ├── interceptors/
│   └── validators/
├── geoai/                            # Core geoai module (ported from frontend library)
│   ├── core/
│   │   └── types.ts               # Type definitions
│   ├── models/                      # AI model implementations (13 models)
│   │   ├── data_providers/          # Map data providers (ESRI, Geobase, Mapbox)
│   │   ├── types/
│   │   │   ├── images/
│   │   │   │   └── GeoRawImage.ts
│   │   │   └── embeddings/
│   │   ├── utils/
│   │   │   └── utils.ts
│   │   └── gghl/
│   │   │       └── polyiou.ts
│   │   ├── registry.ts                # Model registry
│   │   ├── pipeline.ts              # Pipeline system (for chaining)
│   │   └── errors.ts                # Error definitions
├── inference/                        # Inference module
│   ├── inference.controller.ts      # API controller
│   ├── inference.service.ts         # Core inference service
│   ├── models.service.ts           # Model management (preloading)
│   ├── providers.service.ts        # Provider factory
│   └── dto/                      # Request/Response DTOs
│       ├── inference-request.dto.ts
│       └── inference-response.dto.ts
├── processing/                     # Processing module
│   ├── chunking.service.ts          # Area chunking for large regions
│   └── merge.service.ts           # Result merging
```

## API Documentation

API documentation is available at: `http://localhost:3000/api/docs` when the server is running.

## Notes

- Models are loaded in memory on server startup for optimal performance
- Large areas (> 25 tiles) are automatically split into smaller chunks
- Inference results are cached for improved performance
- CORS is enabled for cross-origin requests
- Swagger UI available at `/api/docs`

## License

MIT License - see [LICENSE.md](LICENSE.md) for details
