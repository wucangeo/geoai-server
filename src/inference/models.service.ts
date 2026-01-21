import {
  Injectable,
  OnModuleInit,
  Logger,
  InternalServerErrorException,
} from "@nestjs/common";
import { ModelInstance, ModelConfig } from "@/geoai/core/types";
import { modelRegistry } from "@/geoai/registry";
import { ProviderParams } from "@/geoai/core/types";

@Injectable()
export class ModelsService implements OnModuleInit {
  private readonly logger = new Logger(ModelsService.name);
  private models: Map<string, ModelInstance> = new Map();

  async onModuleInit() {
    this.logger.log("Initializing model preload...");
    await this.preloadModels();
    this.logger.log("Model preload completed!");
  }

  /**
   * Preload all models on server startup
   */
  private async preloadModels(): Promise<void> {
    const loadTasks = modelRegistry.map(async (config) => ({
      task: config.task,
      modelId: config.defaultModelId || "",
    }));

    const tasks = modelRegistry.map((config) => ({
      task: config.task,
      config,
    }));

    for (const { task, config } of tasks) {
      try {
        this.logger.log(`Loading model for task: ${task}...`);
        // Preload with default ESRI provider (no API key needed)
        const defaultProvider: ProviderParams = { provider: "esri" };

        // For geobase models, do not pass modelParams as they use their own pipeline
        const modelParamsToPass = config.library === "@huggingface/transformers" ? config.modelParams : undefined;

        const instance = await config.geobase_ai_pipeline(
          defaultProvider,
          config.defaultModelId,
          modelParamsToPass
        );
        this.models.set(task, instance.instance);
        this.logger.log(`Model loaded for task: ${task}`);
      } catch (error: any) {
        this.logger.error(
          `Failed to load model for task ${task}: ${error.message}`
        );
        // Continue loading other models even if one fails
      }
    }

    this.logger.log(
      `Preloaded ${this.models.size} models successfully.`
    );
  }

  /**
   * Get a model instance for a specific task
   */
  async getModel(
    task: string,
    providerParams: ProviderParams,
    modelId?: string
  ): Promise<ModelInstance> {
    const cacheKey = `${task}-${JSON.stringify(providerParams)}-${modelId || "default"}`;

    // Check if we have a model cached for these parameters
    if (this.models.has(cacheKey)) {
      this.logger.debug(`Using cached model for task: ${task}`);
      return this.models.get(cacheKey)!;
    }

    // Load the model with the specified parameters
    const config = modelRegistry.find((c) => c.task === task);
    if (!config) {
      throw new InternalServerErrorException(`Task '${task}' not found`);
    }

    try {
      const instance = await config.geobase_ai_pipeline(
        providerParams,
        modelId,
        config.modelParams
      );
      this.models.set(cacheKey, instance.instance);
      return instance.instance;
    } catch (error: any) {
      this.logger.error(
        `Failed to load model for task ${task}: ${error.message}`,
        error.stack
      );
      throw new InternalServerErrorException(
        `Failed to load model for task ${task}: ${error.message}`
      );
    }
  }

  /**
   * Get all available tasks
   */
  getAvailableTasks(): string[] {
    return modelRegistry.map((config) => config.task);
  }

  /**
   * Get all model configurations
   */
  getAllModels(): ModelConfig[] {
    return modelRegistry;
  }

  /**
   * Get model configuration for a specific task
   */
  getModelConfig(task: string): ModelConfig | undefined {
    return modelRegistry.find((config) => config.task === task);
  }

  /**
   * Clear all cached models (for memory management)
   */
  clearCache(): void {
    this.logger.log("Clearing model cache...");
    const sizeBefore = this.models.size;
    this.models.clear();
    this.logger.log(`Cleared ${sizeBefore} models from cache`);
  }
}
