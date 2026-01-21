import { MapSource } from "./mapsource";
import { load_image } from "@huggingface/transformers";

export class Geobase extends MapSource {
  private projectRef: string;
  private cogImagery: string;
  private apiKey: string;
  private tileSize = 256;

  constructor({
    projectRef,
    cogImagery,
    apikey,
  }: {
    projectRef: string;
    cogImagery: string;
    apikey: string;
  }) {
    super();
    this.projectRef = projectRef;
    this.cogImagery = cogImagery;
    this.apiKey = apikey;
  }

  protected getTileUrlFromTileCoords(
    tileCoords: [number, number, number],
    _instance: any,
    bands?: number[],
    expression?: string
  ): string {
    const [x, y, z] = tileCoords;
    const baseUrl = `https://api.geobase.app/projects/${this.projectRef}/cogs/${this.cogImagery}/tiles/{z}/{y}/{x}`;
    const url = new URL(baseUrl);

    url.searchParams.append("api_key", this.apiKey);

    if (bands && bands.length > 0) {
      url.searchParams.append("bands", bands.join(","));
    }

    if (expression) {
      url.searchParams.append("expression", expression);
    }

    return url.toString().replace("{x}", x.toString()).replace("{y}", y.toString()).replace("{z}", z.toString());
  }

  getTileSize(): number {
    return this.tileSize;
  }

  getProjectRef(): string {
    return this.projectRef;
  }

  getCogImagery(): string {
    return this.cogImagery;
  }

  getApiKey(): string {
    return this.apiKey;
  }
}
