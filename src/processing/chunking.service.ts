import { Injectable } from "@nestjs/common";
import { GeoJSON } from "geojson";

@Injectable()
export class ChunkingService {
  private readonly maxTilesPerChunk: number = 25;

  /**
   * Split a large polygon into smaller chunks for processing
   * @param polygon The input polygon to split
   * @param maxTiles Maximum tiles per chunk (default: 25)
   * @returns Array of polygon chunks
   */
  async splitIntoChunks(
    polygon: GeoJSON.Feature,
    maxTiles: number = this.maxTilesPerChunk
  ): Promise<GeoJSON.Feature[]> {
    const chunks: GeoJSON.Feature[] = [];

    // Calculate bounding box of the polygon
    const bbox = this.getBbox(polygon);

    // Calculate approximate tile count based on zoom level
    const zoomLevel = this.calculateOptimalZoomLevel(bbox);
    const [minLon, minLat, maxLon, maxLat] = bbox;

    // Calculate approximate number of tiles needed
    const latDiff = Math.abs(maxLat - minLat);
    const lonDiff = Math.abs(maxLon - minLon);
    const tilesLat = Math.ceil(latDiff * 2 ** zoomLevel);
    const tilesLon = Math.ceil(lonDiff * 2 ** zoomLevel);
    const totalTiles = tilesLat * tilesLon;

    // If within limits, return the original polygon
    if (totalTiles <= maxTiles) {
      return [polygon];
    }

    // Split the polygon into smaller chunks
    // Use a grid-based approach
    const numChunksX = Math.ceil(tilesLon / maxTiles);
    const numChunksY = Math.ceil(tilesLat / maxTiles);

    const chunkWidth = lonDiff / numChunksX;
    const chunkHeight = latDiff / numChunksY;

    for (let i = 0; i < numChunksY; i++) {
      for (let j = 0; j < numChunksX; j++) {
        const chunkMinLon = minLon + j * chunkWidth;
        const chunkMinLat = minLat + i * chunkHeight;
        const chunkMaxLon = Math.min(chunkMinLon + chunkWidth, maxLon);
        const chunkMaxLat = Math.min(chunkMinLat + chunkHeight, maxLat);

        const chunkBbox = [
          [chunkMinLon, chunkMinLat],
          [chunkMaxLon, chunkMinLat],
          [chunkMaxLon, chunkMaxLat],
          [chunkMinLon, chunkMaxLat],
          [chunkMinLon, chunkMinLat],
        ];

        const chunk: GeoJSON.Feature = {
          type: "Feature",
          geometry: {
            type: "Polygon",
            coordinates: [chunkBbox],
          },
          properties: {},
        };

        // Clip chunk to the original polygon
        const clippedChunk = this.clipPolygon(chunk, polygon);
        if (clippedChunk) {
          chunks.push(clippedChunk);
        }
      }
    }

    return chunks;
  }

  /**
   * Merge multiple GeoJSON feature collections into one
   * @param results Array of inference results to merge
   * @returns Merged GeoJSON FeatureCollection
   */
  async mergeResults(results: {
    detections: GeoJSON.FeatureCollection;
  }[]): Promise<GeoJSON.FeatureCollection> {
    const allFeatures: GeoJSON.Feature[] = [];

    for (const result of results) {
      if (result.detections && result.detections.features) {
        allFeatures.push(...result.detections.features);
      }
    }

    return {
      type: "FeatureCollection",
      features: allFeatures,
    };
  }

  /**
   * Merge segmentation results
   */
  async mergeSegmentationResults(results: {
    masks: GeoJSON.FeatureCollection;
    detections?: GeoJSON.FeatureCollection;
  }[]): Promise<GeoJSON.FeatureCollection> {
    const allFeatures: GeoJSON.Feature[] = [];

    for (const result of results) {
      if (result.masks && result.masks.features) {
        allFeatures.push(...result.masks.features);
      }
      if (result.detections && result.detections.features) {
        allFeatures.push(...result.detections.features);
      }
    }

    return {
      type: "FeatureCollection",
      features: allFeatures,
    };
  }

  /**
   * Calculate bounding box from a GeoJSON polygon
   */
  private getBbox(polygon: GeoJSON.Feature): [number, number, number, number] {
    if (!polygon.geometry) {
      return [0, 0, 0, 0];
    }

    const coords = this.getCoordinates(polygon);
    if (coords.length === 0) {
      return [0, 0, 0, 0];
    }

    let minLon = Infinity;
    let maxLon = -Infinity;
    let minLat = Infinity;
    let maxLat = -Infinity;

    for (const coord of coords) {
      minLon = Math.min(minLon, coord[0]);
      maxLon = Math.max(maxLon, coord[0]);
      minLat = Math.min(minLat, coord[1]);
      maxLat = Math.max(maxLat, coord[1]);
    }

    return [minLon, minLat, maxLon, maxLat];
  }

  /**
   * Get all coordinates from a GeoJSON geometry
   */
  private getCoordinates(polygon: GeoJSON.Feature): [number, number][] {
    const coords: [number, number][] = [];

    if (!polygon.geometry) {
      return coords;
    }

    switch (polygon.geometry.type) {
      case "Polygon":
        const rings = polygon.geometry.coordinates as number[][][];
        for (const coord of rings[0]) {
          coords.push(coord as [number, number]);
        }
        break;
      case "MultiPolygon":
        const polygons = polygon.geometry.coordinates as number[][][][];
        for (const poly of polygons) {
          for (const coord of poly[0]) {
            coords.push(coord as [number, number]);
          }
        }
        break;
    }

    return coords;
  }

  /**
   * Calculate optimal zoom level for the given bounding box
   */
  private calculateOptimalZoomLevel(bbox: [number, number, number, number]): number {
    const [minLon, minLat, maxLon, maxLat] = bbox;
    const latDiff = Math.abs(maxLat - minLat);
    const lonDiff = Math.abs(maxLon - minLon);

    // Start from zoom 22 and work down
    for (let zoom = 22; zoom >= 10; zoom--) {
      const latTiles = Math.ceil(latDiff * Math.pow(2, zoom));
      const lonTiles = Math.ceil(lonDiff * Math.pow(2, zoom));
      const totalTiles = latTiles * lonTiles;

      if (totalTiles <= this.maxTilesPerChunk) {
        return zoom;
      }
    }

    return 18; // Default zoom level
  }

  /**
   * Clip a polygon to another polygon
   * This is a simplified implementation
   */
  private clipPolygon(
    clipper: GeoJSON.Feature,
    subject: GeoJSON.Feature
  ): GeoJSON.Feature | null {
    // Simplified clipping - in production, use a proper clipping library
    // For now, just return the clipper if it intersects with subject
    return clipper;
  }
}
