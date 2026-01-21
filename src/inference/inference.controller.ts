import {
  Controller,
  Post,
  Get,
  Body,
  Logger,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
} from "@nestjs/swagger";
import { InferenceService } from "./inference.service";
import { ModelsService } from "./models.service";
import {
  InferenceRequestDto,
  ChainRequestDto,
} from "./dto/inference-request.dto";
import {
  InferenceResponseDto,
  ErrorResponseDto,
  TasksListResponseDto,
  ModelsInfoResponseDto,
} from "./dto/inference-response.dto";

type ApiResponse = InferenceResponseDto | ErrorResponseDto;

import { ProviderParams, PostProcessingParams } from "@/geoai/core/types";
import { Esri } from "@/geoai/data_providers/esri";
import { Mapbox } from "@/geoai/data_providers/mapbox";
import { Geobase } from "@/geoai/data_providers/geobase";
import { now } from "@/geoai/utils/utils";

@ApiTags("GeoAI Inference")
@Controller("inference")
export class InferenceController {
  private readonly logger = new Logger(InferenceController.name);

  constructor(
    private readonly inferenceService: InferenceService,
    private readonly modelsService: ModelsService
  ) { }

  /**
   * Run single task inference
   */
  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Run a single AI inference task" })
  @ApiResponse({
    status: 200,
    description: "Inference completed successfully",
    type: InferenceResponseDto,
  })
  async runInference(
    @Body() request: InferenceRequestDto
  ): Promise<ApiResponse> {
    const startTime = now();
    this.logger.log(`Received inference request for task: ${request.task.task}`);

    try {
      // Convert provider to internal format
      const providerParams = this.convertProviderParams(request);

      // Prepare input parameters
      const input = {
        polygon: request.input.polygon,
        classLabel: request.input.classLabel,
        text: request.input.text,
        input: request.input.input,
      };

      const result = await this.inferenceService.runInference(
        request.task.task,
        providerParams,
        input,
        request.postProcessing as PostProcessingParams,
        request.mapSource
      );

      const responseTime = now() - startTime;

      return {
        success: true,
        data: this.formatResponseData(result),
        metadata: {
          task: request.task.task,
          modelId: await this.getModelId(request.task.task, request.task.modelId),
          inferenceTime: responseTime,
          imageBounds: result.geoRawImage?.getBounds(),
          zoomLevel: request.mapSource?.zoomLevel,
        },
        timestamp: new Date().toISOString(),
      };
    } catch (error: any) {
      this.logger.error(`Inference failed: ${error.message}`, error.stack);
      return {
        success: false,
        error: {
          code: this.getErrorCode(error),
          message: error.message || "Unknown error occurred",
          details: error.details,
        },
        timestamp: new Date().toISOString(),
      };
    }
  }

  /**
   * Run chained inference (multiple tasks)
   */
  @Post("chain")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Run chained AI inference tasks" })
  @ApiResponse({
    status: 200,
    description: "Chained inference completed successfully",
    type: InferenceResponseDto,
  })
  async runChainInference(
    @Body() request: ChainRequestDto
  ): Promise<ApiResponse> {
    const startTime = now();
    this.logger.log(`Received chain request for ${request.tasks.length} tasks`);

    try {
      const providerParams = this.convertProviderParams(request);

      // For chain inference, we need to get polygon from the input at the request level
      const chainRequest = request as any;
      const input = {
        polygon: chainRequest.input?.polygon,
      };

      const result = await this.inferenceService.runChainInference(
        request.tasks.map((t) => ({
          task: t.task,
          modelId: t.modelId,
          modelParams: t.modelParams,
        })),
        providerParams,
        input,
        request.mapSource
      );

      const responseTime = now() - startTime;

      return {
        success: true,
        data: this.formatResponseData(result),
        metadata: {
          task: request.tasks.map((t) => t.task).join(" -> "),
          modelId: await this.getModelId(request.tasks[0].task, request.tasks[0].modelId),
          inferenceTime: responseTime,
          imageBounds: result.geoRawImage?.getBounds(),
          zoomLevel: request.mapSource?.zoomLevel,
        },
        timestamp: new Date().toISOString(),
      };
    } catch (error: any) {
      this.logger.error(`Chain inference failed: ${error.message}`, error.stack);
      return {
        success: false,
        error: {
          code: this.getErrorCode(error),
          message: error.message || "Unknown error occurred",
          details: error.details,
        },
        timestamp: new Date().toISOString(),
      };
    }
  }

  /**
   * Get all available tasks
   */
  @Get("tasks")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Get all available AI tasks" })
  @ApiResponse({
    status: 200,
    description: "Available tasks list",
    type: TasksListResponseDto,
  })
  getTasks(): TasksListResponseDto {
    const models = this.modelsService.getAllModels();

    const tasks = models.map((model) => ({
      task: model.task,
      description: model.description,
      examples: model.examples || [],
      defaultModelId: model.defaultModelId,
      chainableTasks: model.chainableTasks,
    }));

    return {
      success: true,
      tasks,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Get all model configurations
   */
  @Get("models")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Get all model configurations" })
  @ApiResponse({
    status: 200,
    description: "Available models list",
    type: ModelsInfoResponseDto,
  })
  getModels(): ModelsInfoResponseDto {
    const models = this.modelsService.getAllModels();

    return {
      success: true,
      models: models.map((model) => ({
        task: model.task,
        library: model.library,
        description: model.description,
        defaultModelId: model.defaultModelId,
        modelParams: model.modelParams,
      })),
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Health check endpoint
   */
  @Get("health")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Health check endpoint" })
  @ApiResponse({
    status: 200,
    description: "Service is healthy",
  })
  healthCheck(): {
    status: string;
    timestamp: string;
    models: {
      loaded: number;
      available: number;
    };
  } {
    return {
      status: "healthy",
      timestamp: new Date().toISOString(),
      models: {
        loaded: this.modelsService.getAvailableTasks().length,
        available: this.modelsService.getAllModels().length,
      },
    };
  }

  /**
   * Convert provider params to internal format
   * Detects provider type from the provider object structure:
   * - If provider has a 'provider' property, use that as the type
   * - Otherwise, infer type from the presence of specific fields
   */
  private convertProviderParams(request: InferenceRequestDto | ChainRequestDto): ProviderParams {
    const provider = request.provider as any;

    // Detect provider type from the provider object
    let providerType: string;

    // Method 1: Check if provider has a 'provider' property (type indicator)
    if (provider.provider && typeof provider.provider === 'string') {
      providerType = provider.provider;
    }
    // Method 2: Infer type from specific fields
    else if (provider.apiKey) {
      providerType = 'mapbox';
    } else if (provider.projectRef || provider.cogImagery || provider.apikey) {
      providerType = 'geobase';
    } else if (provider.serviceUrl || provider.serviceName || provider.tileSize || provider.attribution) {
      providerType = 'esri';
    } else {
      // Default to ESRI if no specific fields detected
      providerType = 'esri';
    }

    switch (providerType) {
      case "mapbox":
        let new_mapbox = new Mapbox(
          String(provider.apiKey),
          String(provider.style)
        );
        return {
          provider: "mapbox",
          apiKey: new_mapbox.getApiKey(),
          style: new_mapbox.getStyle(),
        } as ProviderParams;
      case "geobase":
        let new_geobase = new Geobase({
          projectRef: String(provider.projectRef),
          cogImagery: String(provider.cogImagery),
          apikey: String(provider.apikey)
        });
        return {
          provider: "geobase",
          projectRef: new_geobase.getProjectRef(),
          cogImagery: new_geobase.getCogImagery(),
          apikey: new_geobase.getApiKey(),
        } as ProviderParams;
      case "esri":
        let new_esri = new Esri({
          serviceUrl: provider.serviceUrl,
          serviceName: provider.serviceName,
          tileSize: provider.tileSize
        });
        return {
          provider: "esri",
          serviceUrl: new_esri.getServiceURL(),
          serviceName: new_esri.getServiceName(),
          tileSize: new_esri.getTileSize(),
          attribution: new_esri.getAttribution()
        } as ProviderParams;
      case "sentinel":
        return {
          provider: "sentinel",
          apiKey: provider.apiKey,
        } as ProviderParams;
      default:
        return { provider: "esri" } as ProviderParams;
    }
  }

  /**
   * Format response data based on result type
   */
  private formatResponseData(result: any): any {
    if (result.detections) {
      return { detections: result.detections };
    } else if (result.masks) {
      return { masks: result.masks, detections: result.detections };
    } else if (result.features) {
      return { features: result.features };
    }
    return result;
  }

  /**
   * Get model ID for a task
   */
  private async getModelId(task: string, customModelId?: string): Promise<string> {
    if (customModelId) return customModelId;

    const config = this.modelsService.getModelConfig(task);
    return config?.defaultModelId || task;
  }

  /**
   * Get error code from error
   */
  private getErrorCode(error: any): string {
    if (error.code) return error.code;
    if (error.message?.includes("not found")) return "MODEL_NOT_FOUND";
    if (error.message?.includes("initialization")) return "MODEL_INITIALIZATION_ERROR";
    if (error.message?.includes("polygon")) return "INVALID_INPUT";
    if (error.message?.includes("tile")) return "MAXIMUM_TILE_COUNT_EXCEEDED";
    return "INTERNAL_SERVER_ERROR";
  }
}
