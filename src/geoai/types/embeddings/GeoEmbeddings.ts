export class GeoEmbeddings {
  private embeddings: number[][];
  private bounds: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
  private patchSize: number;

  constructor(
    embeddings: number[][],
    bounds: { north: number; south: number; east: number; west: number },
    patchSize: number
  ) {
    this.embeddings = embeddings;
    this.bounds = bounds;
    this.patchSize = patchSize;
  }

  /**
   * Get the embeddings array
   */
  getEmbeddings(): number[][] {
    return this.embeddings;
  }

  /**
   * Get the bounds of the embeddings
   */
  getBounds(): {
    north: number;
    south: number;
    east: number;
    west: number;
  } {
    return { ...this.bounds };
  }

  /**
   * Get the patch size
   */
  getPatchSize(): number {
    return this.patchSize;
  }

  /**
   * Calculate similarity matrix between all embeddings
   */
  calculateSimilarityMatrix(): number[][] {
    const n = this.embeddings.length;
    const matrix: number[][] = [];

    for (let i = 0; i < n; i++) {
      matrix[i] = [];
      for (let j = 0; j < n; j++) {
        // Cosine similarity
        const similarity = this.cosineSimilarity(
          this.embeddings[i],
          this.embeddings[j]
        );
        matrix[i][j] = similarity;
      }
    }

    return matrix;
  }

  private cosineSimilarity(a: number[], b: number[]): number {
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }

    if (normA === 0 || normB === 0) return 0;
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }
}
