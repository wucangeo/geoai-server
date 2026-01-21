import { Module } from "@nestjs/common";
import { GeoAIModule } from "./geoai/geoai.module";
import { InferenceModule } from "./inference/inference.module";
import { ProcessingModule } from "./processing/processing.module";
import { CommonModule } from "./common/common.module";

@Module({
  imports: [
    GeoAIModule,
    InferenceModule,
    ProcessingModule,
    CommonModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
