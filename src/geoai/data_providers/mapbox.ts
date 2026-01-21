import { MapSource } from "./mapsource";
import { load_image } from "@huggingface/transformers";

export class Mapbox extends MapSource {
  private apiKey: string;
  private style: string;
  private tileSize = 256;

  constructor(apiKey: string, style: string = "mapbox.satellite") {
    super();
    this.apiKey = apiKey;
    this.style = style;
  }

  protected getTileUrlFromTileCoords(
    tileCoords: [number, number, number],
    _instance: any,
    _bands?: number[],
    _expression?: string
  ): string {
    const [x, y, z] = tileCoords;
    return `https://api.mapbox.com/styles/v1/${this.style}/tiles/${z}/${x}/${y}?access_token=${this.apiKey}`;
  }

  getTileSize(): number {
    return this.tileSize;
  }

  getApiKey(): string {
    return this.apiKey;
  }

  getStyle(): string {
    return this.style;
  }
}
