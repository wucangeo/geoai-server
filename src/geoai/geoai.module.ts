import { Module, Global } from "@nestjs/common";
import { CacheService } from "@/common/cache/cache.service";

// Export core types and utilities for use throughout the application
export * from "./core/types";
export * from "./registry";

// Export classes for direct use if needed
export * from "./models/base_model";
export * from "./models/object_detection";
export * from "./models/zero_shot_object_detection";
export * from "./models/mask_generation";
export * from "./models/oriented_object_detection";
export * from "./models/geoai_models";
export * from "./models/oil_storage_tank_detection";
export * from "./models/building_footprint_segmentation";
export * from "./models/land_cover_classification";
export * from "./models/image_feature_extraction";

// Export utilities
export * from "./utils/utils";
export * from "./utils/gghl/polyiou";

// Export types
export * from "./types/images/GeoRawImage";
export * from "./types/embeddings/GeoEmbeddings";

// Export data providers
export * from "./data_providers/mapsource";
export * from "./data_providers/esri";
export * from "./data_providers/geobase";
export * from "./data_providers/mapbox";

// Export errors
export * from "./errors";

@Global()
@Module({
  providers: [CacheService],
  exports: [
    CacheService,
  ],
})
export class GeoAIModule {}
