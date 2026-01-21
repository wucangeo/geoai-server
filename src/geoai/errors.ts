export enum ErrorType {
  // Task related errors
  TaskNotFound = "TASK_NOT_FOUND",
  InvalidTaskChain = "INVALID_TASK_CHAIN",
  MissingInputField = "MISSING_INPUT_FIELD",

  // Model related errors
  ModelInitializationError = "MODEL_INITIALIZATION_ERROR",
  ModelNotFoundError = "MODEL_NOT_FOUND",
  ModelExecutionError = "MODEL_EXECUTION_ERROR",

  // Data provider related errors
  ProviderInitializationError = "PROVIDER_INITIALIZATION_ERROR",
  ImageFetchError = "IMAGE_FETCH_ERROR",
  MaximumTileCountExceeded = "MAXIMUM_TILE_COUNT_EXCEEDED",

  // General errors
  InvalidInput = "INVALID_INPUT",
  InternalServerError = "INTERNAL_SERVER_ERROR",
}

export class GeobaseError extends Error {
  constructor(
    public type: ErrorType,
    message: string,
    public details?: any
  ) {
    super(message);
    this.name = "GeobaseError";
  }
}
