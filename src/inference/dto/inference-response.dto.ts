import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class InferenceMetadata {
  @ApiProperty({ description: "The AI task that was performed" })
  task: string;

  @ApiProperty({ description: "Model ID used" })
  modelId: string;

  @ApiProperty({ description: "Inference time in milliseconds" })
  inferenceTime: number;

  @ApiProperty({ description: "Image bounds (north, south, east, west)" })
  imageBounds: {
    north: number;
    south: number;
    east: number;
    west: number;
  };

  @ApiPropertyOptional({ description: "Zoom level used" })
  zoomLevel?: number;

  @ApiPropertyOptional({ description: "Tile size" })
  tileSize?: number;
}

export class InferenceResponseData {
  @ApiProperty({ description: "Detected features as GeoJSON FeatureCollection" })
  detections?: GeoJSON.FeatureCollection;

  @ApiPropertyOptional({ description: "Segmentation masks as GeoJSON FeatureCollection" })
  masks?: GeoJSON.FeatureCollection;

  @ApiPropertyOptional({ description: "Feature extraction results" })
  features?: {
    features: number[][];
    similarityMatrix: number[][];
    patchSize: number;
    metadata: {
      numPatches: number;
      featureDimensions: number;
      modelId: string;
    };
  };
}

export class InferenceResponseDto {
  @ApiProperty({ description: "Success status" })
  success: boolean;

  @ApiPropertyOptional({ description: "Response data" })
  data?: InferenceResponseData;

  @ApiPropertyOptional({ description: "Metadata about the inference" })
  metadata?: InferenceMetadata;

  @ApiPropertyOptional({ description: "Optional message" })
  message?: string;

  @ApiProperty({ description: "ISO 8601 timestamp" })
  timestamp: string;
}

export class ErrorResponseDto {
  @ApiProperty({ description: "Success status (always false for errors)" })
  success: false;

  @ApiProperty({ description: "Error information" })
  error: {
    code: string;
    message: string;
    details?: any;
  };

  @ApiProperty({ description: "ISO 8601 timestamp" })
  timestamp: string;
}

export class TaskInfoDto {
  @ApiProperty({ description: "Task name" })
  task: string;

  @ApiProperty({ description: "Task description" })
  description: string;

  @ApiProperty({ description: "Task examples" })
  examples: string[];

  @ApiPropertyOptional({ description: "Default model ID" })
  defaultModelId?: string;

  @ApiPropertyOptional({ description: "Chainable tasks" })
  chainableTasks?: string[];
}

export class TasksListResponseDto {
  @ApiProperty({ description: "Success status" })
  success: boolean;

  @ApiProperty({ description: "Array of available tasks" })
  tasks: TaskInfoDto[];

  @ApiProperty({ description: "ISO 8601 timestamp" })
  timestamp: string;
}

export class ModelsInfoResponseDto {
  @ApiProperty({ description: "Success status" })
  success: boolean;

  @ApiProperty({ description: "Array of model configurations" })
  models: {
    task: string;
    library: string;
    description: string;
    defaultModelId?: string;
    modelParams?: any;
  }[];

  @ApiProperty({ description: "ISO 8601 timestamp" })
  timestamp: string;
}
