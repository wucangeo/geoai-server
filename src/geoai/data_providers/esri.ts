import { MapSource } from "./mapsource";
import { load_image } from "@huggingface/transformers";

export class Esri extends MapSource {
  private serviceUrl: string;
  private serviceName: string;
  private tileSize: number;
  private attribution: string;

  constructor({
    serviceUrl = "",
    serviceName = "",
    tileSize = 512,
    attribution = "Tiles &copy; Esri",
  }: {
    serviceUrl?: string;
    serviceName?: string;
    tileSize?: number;
    attribution?: string;
  }) {
    super();
    this.serviceUrl = serviceUrl || "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
    this.serviceName = serviceName || "World_Imagery";
    this.tileSize = tileSize;
    this.attribution = attribution;
  }

  getTileUrlFromTileCoords(
    tileCoords: [number, number, number],
    _instance: any,
    _bands?: number[],
    _expression?: string
  ): string {
    const [x, y, z] = tileCoords;
    let url = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
    return url
      .replace("{x}", x.toString())
      .replace("{y}", y.toString())
      .replace("{z}", z.toString());
  }

  getTileSize(): number {
    return this.tileSize;
  }

  getAttribution(): string {
    return this.attribution;
  }

  getServiceName(): string {
    return this.serviceName;
  }

  getServiceURL(): string {
    return this.serviceUrl;
  }
}
