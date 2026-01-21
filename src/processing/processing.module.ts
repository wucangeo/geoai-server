import { Module } from "@nestjs/common";
import { ChunkingService } from "./chunking.service";
import { MergeService } from "./merge.service";

@Module({
  providers: [ChunkingService, MergeService],
  exports: [ChunkingService, MergeService],
})
export class ProcessingModule {}
