import { IsString, IsObject, IsOptional, IsNumber, IsArray, IsDefined } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export type ProviderType = "esri" | "geobase" | "mapbox" | "sentinel";

export class TaskConfigDto {
  @ApiProperty({ description: "The AI task to perform" })
  @IsString()
  task: string;

  @ApiPropertyOptional({ description: "Optional model ID to override default" })
  @IsString()
  @IsOptional()
  modelId?: string;

  @ApiPropertyOptional({ description: "Optional model parameters" })
  @IsObject()
  @IsOptional()
  modelParams?: Record<string, any>;
}

export class MapboxParamsDto {
  @ApiProperty({ description: "Mapbox API key" })
  @IsString()
  @IsDefined()
  apiKey: string;

  @ApiProperty({ description: "Mapbox style (default: mapbox.satellite)" })
  @IsString()
  @IsOptional()
  style?: string;
}

export class GeobaseParamsDto {
  @ApiProperty({ description: "Geobase project reference" })
  @IsString()
  @IsDefined()
  projectRef: string;

  @ApiProperty({ description: "Geobase COG imagery" })
  @IsString()
  @IsOptional()
  cogImagery: string;

  @ApiProperty({ description: "Geobase API key" })
  @IsString()
  @IsOptional()
  apikey: string;
}

export class EsriParamsDto {
  @ApiPropertyOptional({ description: "ESRI service URL" })
  @IsString()
  @IsOptional()
  serviceUrl?: string;

  @ApiPropertyOptional({ description: "ESRI service name" })
  @IsString()
  @IsOptional()
  serviceName?: string;

  @ApiPropertyOptional({ description: "ESRI tile size" })
  @IsNumber()
  @IsOptional()
  tileSize?: number;

  @ApiPropertyOptional({ description: "ESRI attribution" })
  @IsString()
  @IsOptional()
  attribution?: string;
}

export class SentinelParamsDto {
  @ApiProperty({ description: "Sentinel API key" })
  @IsString()
  @IsOptional()
  apiKey: string;
}

export class InferenceInputDto {
  @ApiProperty({ description: "GeoJSON polygon feature defining the area of interest" })
  @IsObject()
  @IsDefined()
  polygon: GeoJSON.Feature;

  @ApiPropertyOptional({ description: "Class label for zero-shot detection" })
  @IsString()
  @IsOptional()
  classLabel?: string;

  @ApiPropertyOptional({ description: "Text prompt for zero-shot detection" })
  @IsString()
  @IsOptional()
  text?: string;

  @ApiPropertyOptional({ description: "Segmentation input (points or boxes)" })
  @IsObject()
  @IsOptional()
  input?: {
    type: "points" | "boxes";
    coordinates: number[];
  };
}

export class MapSourceParamsDto {
  @ApiPropertyOptional({ description: "Zoom level for map tiles" })
  @IsNumber()
  @IsOptional()
  zoomLevel?: number;

  @ApiPropertyOptional({ description: "Image bands to select" })
  @IsArray()
  @IsOptional()
  bands?: number[];

  @ApiPropertyOptional({ description: "Band expression for processing" })
  @IsString()
  @IsOptional()
  expression?: string;
}

export class PostProcessingParamsDto {
  @ApiPropertyOptional({ description: "Confidence threshold for detection" })
  @IsNumber()
  @IsOptional()
  confidence?: number;

  @ApiPropertyOptional({ description: "NMS threshold" })
  @IsNumber()
  @IsOptional()
  iouThreshold?: number;

  @ApiPropertyOptional({ description: "Max number of masks" })
  @IsNumber()
  @IsOptional()
  maxMasks?: number;

  @ApiPropertyOptional({ description: "Top k results" })
  @IsNumber()
  @IsOptional()
  topk?: number;

  @ApiPropertyOptional({ description: "Detection threshold" })
  @IsNumber()
  @IsOptional()
  threshold?: number;

  @ApiPropertyOptional({ description: "Minimum area filter" })
  @IsNumber()
  @IsOptional()
  minArea?: number;
}

export class InferenceRequestDto {
  @ApiProperty({ description: "Task configuration" })
  @IsDefined()
  task: TaskConfigDto;

  @ApiProperty({ description: "Provider parameters (esri, geobase, mapbox, or sentinel)" })
  @IsDefined()
  provider: MapboxParamsDto | GeobaseParamsDto | EsriParamsDto | SentinelParamsDto;

  @ApiProperty({ description: "Input data" })
  @IsDefined()
  input: InferenceInputDto;

  @ApiPropertyOptional({ description: "Post-processing parameters" })
  @IsObject()
  @IsOptional()
  postProcessing?: PostProcessingParamsDto;

  @ApiPropertyOptional({ description: "Map source parameters" })
  @IsObject()
  @IsOptional()
  mapSource?: MapSourceParamsDto;
}

export class ChainRequestDto {
  @ApiProperty({ description: "Array of tasks to chain" })
  @IsArray()
  @IsDefined()
  tasks: TaskConfigDto[];

  @ApiProperty({ description: "Provider parameters" })
  @IsObject()
  provider: MapboxParamsDto | GeobaseParamsDto | EsriParamsDto | SentinelParamsDto;

  @ApiPropertyOptional({ description: "Map source parameters" })
  @IsObject()
  @IsOptional()
  mapSource?: MapSourceParamsDto;
}
