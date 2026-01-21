import { Injectable } from "@nestjs/common";

@Injectable()
export class MergeService {
  /**
   * Merge multiple GeoJSON feature collections into one
   * @param collections Array of feature collections to merge
   * @returns Merged GeoJSON FeatureCollection
   */
  mergeFeatureCollections(collections: GeoJSON.FeatureCollection[]): GeoJSON.FeatureCollection {
    const allFeatures: GeoJSON.Feature[] = [];

    for (const collection of collections) {
      if (collection && collection.features) {
        allFeatures.push(...collection.features);
      }
    }

    return {
      type: "FeatureCollection",
      features: allFeatures,
    };
  }

  /**
   * Merge multiple detection results
   * @param results Array of detection results
   * @returns Merged detection result
   */
  mergeDetectionResults(results: {
    detections: GeoJSON.FeatureCollection;
    geoRawImage?: any;
  }[]): { detections: GeoJSON.FeatureCollection; geoRawImage?: any } {
    const detections = this.mergeFeatureCollections(
      results.map((r) => r.detections)
    );

    // Use the geoRawImage from the first result (they should all be from the same area)
    const geoRawImage = results[0]?.geoRawImage;

    return { detections, geoRawImage };
  }

  /**
   * Merge multiple segmentation results
   * @param results Array of segmentation results
   * @returns Merged segmentation result
   */
  mergeSegmentationResults(results: {
    masks: GeoJSON.FeatureCollection;
    detections?: GeoJSON.FeatureCollection;
    geoRawImage?: any;
  }[]): {
    masks: GeoJSON.FeatureCollection;
    detections?: GeoJSON.FeatureCollection;
    geoRawImage?: any;
  } {
    const allMaskFeatures: GeoJSON.Feature[] = [];
    const allDetectionFeatures: GeoJSON.Feature[] = [];

    for (const result of results) {
      if (result.masks && result.masks.features) {
        allMaskFeatures.push(...result.masks.features);
      }
      if (result.detections && result.detections.features) {
        allDetectionFeatures.push(...result.detections.features);
      }
    }

    const masks: GeoJSON.FeatureCollection = {
      type: "FeatureCollection",
      features: allMaskFeatures,
    };

    const detections: GeoJSON.FeatureCollection | undefined = allDetectionFeatures.length > 0
      ? {
          type: "FeatureCollection",
          features: allDetectionFeatures,
        }
      : undefined;

    // Use the geoRawImage from the first result
    const geoRawImage = results[0]?.geoRawImage;

    return { masks, detections, geoRawImage };
  }

  /**
   * Deduplicate features based on geometry proximity
   * @param features Features to deduplicate
   * @param distance Threshold distance in degrees
   * @returns Deduplicated features
   */
  deduplicateFeatures(
    features: GeoJSON.Feature[],
    distance: number = 0.0001
  ): GeoJSON.Feature[] {
    const deduplicated: GeoJSON.Feature[] = [];
    const used = new Set<number>();

    for (let i = 0; i < features.length; i++) {
      if (used.has(i)) continue;

      const feature = features[i];
      let shouldInclude = true;

      for (let j = i + 1; j < features.length; j++) {
        if (used.has(j)) continue;

        if (this.featuresAreClose(feature, features[j], distance)) {
          // Mark both as used to avoid duplicates
          used.add(j);
          shouldInclude = false;
        }
      }

      if (shouldInclude) {
        deduplicated.push(feature);
      }
      used.add(i);
    }

    return deduplicated;
  }

  /**
   * Check if two features are close to each other
   */
  private featuresAreClose(
    feature1: GeoJSON.Feature,
    feature2: GeoJSON.Feature,
    distance: number
  ): boolean {
    if (!feature1.geometry || !feature2.geometry) {
      return false;
    }

    const center1 = this.getFeatureCenter(feature1);
    const center2 = this.getFeatureCenter(feature2);

    const dist = Math.sqrt(
      Math.pow(center1[0] - center2[0], 2) +
        Math.pow(center1[1] - center2[1], 2)
    );

    return dist < distance;
  }

  /**
   * Get the center point of a feature
   */
  private getFeatureCenter(feature: GeoJSON.Feature): [number, number] {
    if (!feature.geometry) return [0, 0];

    const coords = this.getFeatureCoordinates(feature);
    if (coords.length === 0) return [0, 0];

    const [sumX, sumY] = coords.reduce(
      ([accX, accY], [x, y]) => [accX + x, accY + y],
      [0, 0]
    );

    return [sumX / coords.length, sumY / coords.length];
  }

  /**
   * Get all coordinates from a feature geometry
   */
  private getFeatureCoordinates(feature: GeoJSON.Feature): [number, number][] {
    const coords: [number, number][] = [];

    if (!feature.geometry) return coords;

    switch (feature.geometry.type) {
      case "Point":
        const point = feature.geometry.coordinates as [number, number];
        coords.push(point);
        break;
      case "LineString":
        const lineCoords = feature.geometry.coordinates as [number, number][];
        coords.push(...lineCoords);
        break;
      case "Polygon":
        const polygonCoords = feature.geometry.coordinates as number[][][];
        for (const ring of polygonCoords) {
          for (const coord of ring) {
            coords.push(coord as [number, number]);
          }
        }
        break;
      case "MultiPolygon":
        const multiPolyCoords = feature.geometry.coordinates as number[][][][];
        for (const polygon of multiPolyCoords) {
          for (const ring of polygon) {
            for (const coord of ring) {
              coords.push(coord as [number, number]);
            }
          }
        }
        break;
    }

    return coords;
  }
}
