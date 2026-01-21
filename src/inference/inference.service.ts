import { Injectable, Logger } from "@nestjs/common";
import { InferenceParams, ObjectDetectionResults, SegmentationResults, ImageFeatureExtractionResults } from "@/geoai/core/types";
import { ModelsService } from "./models.service";
import { CacheService } from "@/common/cache/cache.service";
import { ChunkingService } from "@/processing/chunking.service";
import { MergeService } from "@/processing/merge.service";
import { ProviderParams } from "@/geoai/core/types";
import { now } from "@/geoai/utils/utils";

@Injectable()
export class InferenceService {
  private readonly logger = new Logger(InferenceService.name);

  constructor(
    private readonly modelsService: ModelsService,
    private readonly cacheService: CacheService,
    private readonly chunkingService: ChunkingService,
    private readonly mergeService: MergeService
  ) {}

  /**
   * Run single task inference
   */
  async runInference(
    task: string,
    providerParams: ProviderParams,
    input: InferenceParams["inputs"],
    postProcessingParams?: InferenceParams["postProcessingParams"],
    mapSourceParams?: InferenceParams["mapSourceParams"]
  ): Promise<ObjectDetectionResults | SegmentationResults | ImageFeatureExtractionResults> {
    const startTime = now();
    this.logger.log(`Starting inference for task: ${task}`);

    // Generate cache key
    const cacheKey = this.generateCacheKey(task, input, postProcessingParams, mapSourceParams);

    // Check cache
    const cached = this.cacheService.getResult<any>(cacheKey);
    if (cached) {
      this.logger.log(`Cache hit for task: ${task}`);
      return cached;
    }

    // Get model instance
    const model = await this.modelsService.getModel(task, providerParams);

    // Check if area is too large and needs chunking
    const needsChunking = await this.shouldChunk(input.polygon);

    let result: any;
    if (needsChunking) {
      result = await this.runChunkedInference(
        task,
        providerParams,
        input,
        postProcessingParams,
        mapSourceParams
      );
    } else {
      // Run single inference
      const inferenceParams: InferenceParams = {
        inputs: input,
        postProcessingParams,
        mapSourceParams,
      };

      result = await model.inference(inferenceParams);
    }

    // Cache result
    this.cacheService.setResult(cacheKey, result);

    const endTime = now();
    this.logger.log(`Inference completed for task: ${task}. Time: ${endTime - startTime}ms`);

    return result;
  }

  /**
   * Run chained inference (multiple tasks)
   */
  async runChainInference(
    tasks: { task: string; modelId?: string; modelParams?: any }[],
    providerParams: ProviderParams,
    input: InferenceParams["inputs"],
    mapSourceParams?: InferenceParams["mapSourceParams"]
  ): Promise<any> {
    const startTime = now();
    this.logger.log(`Starting chained inference for ${tasks.length} tasks`);

    let currentInput: any = { inputs: { ...input } };

    for (const taskConfig of tasks) {
      const model = await this.modelsService.getModel(
        taskConfig.task,
        providerParams,
        taskConfig.modelId
      );

      const inferenceParams: InferenceParams = {
        inputs: currentInput.inputs,
        mapSourceParams,
      };

      this.logger.log(`Executing task: ${taskConfig.task}`);
      currentInput = await model.inference(inferenceParams);
    }

    const endTime = now();
    this.logger.log(
      `Chained inference completed. Time: ${endTime - startTime}ms`
    );

    return currentInput;
  }

  /**
   * Run inference with chunking for large areas
   */
  private async runChunkedInference(
    task: string,
    providerParams: ProviderParams,
    input: InferenceParams["inputs"],
    postProcessingParams?: InferenceParams["postProcessingParams"],
    mapSourceParams?: InferenceParams["mapSourceParams"]
  ): Promise<any> {
    this.logger.log(`Area too large, chunking into smaller pieces`);

    const chunks = await this.chunkingService.splitIntoChunks(input.polygon);
    this.logger.log(`Split into ${chunks.length} chunks`);

    const results = [];
    for (const chunk of chunks) {
      const model = await this.modelsService.getModel(task, providerParams);
      const inferenceParams: InferenceParams = {
        inputs: { ...input, polygon: chunk },
        postProcessingParams,
        mapSourceParams,
      };

      const result = await model.inference(inferenceParams);
      results.push(result);
    }

    // Merge results
    if (task.includes("segmentation")) {
      return this.mergeService.mergeSegmentationResults(results);
    } else {
      return this.mergeService.mergeDetectionResults(results);
    }
  }

  /**
   * Check if the polygon area is too large and needs chunking
   */
  private async shouldChunk(polygon: GeoJSON.Feature): Promise<boolean> {
    // Calculate approximate tile count
    if (!polygon.geometry || polygon.geometry.type !== "Polygon") {
      return false;
    }

    const coords = this.getPolygonCoordinates(polygon);
    if (coords.length === 0) return false;

    const [minLon, minLat, maxLon, maxLat] = coords.reduce(
      (acc, coord) => [
        Math.min(acc[0], coord[0]),
        Math.min(acc[1], coord[1]),
        Math.max(acc[2], coord[0]),
        Math.max(acc[3], coord[1]),
      ],
      [Infinity, Infinity, -Infinity, -Infinity]
    );

    // Approximate tile calculation at zoom 18
    const latDiff = maxLat - minLat;
    const lonDiff = maxLon - minLon;
    const tilesLat = Math.ceil(latDiff * Math.pow(2, 18));
    const tilesLon = Math.ceil(lonDiff * Math.pow(2, 18));
    const totalTiles = tilesLat * tilesLon;

    return totalTiles > 25; // Threshold for chunking
  }

  /**
   * Get all coordinates from a polygon
   */
  private getPolygonCoordinates(polygon: GeoJSON.Feature): [number, number][] {
    if (!polygon.geometry) return [];

    switch (polygon.geometry.type) {
      case "Polygon":
        return polygon.geometry.coordinates[0] as [number, number][];
      case "MultiPolygon":
        return polygon.geometry.coordinates.flatMap(
          (poly) => poly[0] as [number, number][]
        );
      default:
        return [];
    }
  }

  /**
   * Generate a cache key for the inference request
   */
  private generateCacheKey(
    task: string,
    input: InferenceParams["inputs"],
    postProcessingParams?: InferenceParams["postProcessingParams"],
    mapSourceParams?: InferenceParams["mapSourceParams"]
  ): string {
    const hash = JSON.stringify({
      task,
      polygon: input.polygon,
      postProcessingParams,
      mapSourceParams,
    });
    return Buffer.from(hash).toString("base64").substring(0, 64);
  }
}
