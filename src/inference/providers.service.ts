import { Injectable } from "@nestjs/common";
import { Mapbox } from "@/geoai/data_providers/mapbox";
import { Geobase } from "@/geoai/data_providers/geobase";
import { Esri } from "@/geoai/data_providers/esri";
import { ProviderParams } from "@/geoai/core/types";

@Injectable()
export class ProvidersService {
  /**
   * Create a data provider instance based on provider type
   */
  createProvider(providerParams: ProviderParams): Mapbox | Geobase | Esri {
    switch (providerParams.provider) {
      case "mapbox":
        return new Mapbox(
          providerParams.apiKey,
          providerParams.style || "mapbox.satellite"
        );
      case "geobase":
        return new Geobase({
          projectRef: providerParams.projectRef!,
          cogImagery: providerParams.cogImagery!,
          apikey: providerParams.apikey!,
        });
      case "esri":
        return new Esri({
          serviceUrl: providerParams.serviceUrl,
          serviceName: providerParams.serviceName,
          tileSize: providerParams.tileSize,
          attribution: providerParams.attribution,
        });
      default:
        throw new Error(
          `Unsupported provider: ${(providerParams as any).provider}`
        );
    }
  }
}
