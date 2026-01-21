import { Module } from "@nestjs/common";
import { InferenceController } from "./inference.controller";
import { InferenceService } from "./inference.service";
import { ModelsService } from "./models.service";
import { ProvidersService } from "./providers.service";
import { CacheService } from "@/common/cache/cache.service";
import { ChunkingService } from "@/processing/chunking.service";
import { MergeService } from "@/processing/merge.service";

@Module({
  controllers: [InferenceController],
  providers: [
    InferenceService,
    ModelsService,
    ProvidersService,
    CacheService,
    ChunkingService,
    MergeService,
  ],
  exports: [InferenceService, ModelsService, CacheService],
})
export class InferenceModule {}
