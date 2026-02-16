export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    details?: any;
  };
  timestamp: string;
  correlationId?: string;
}

export class ResponseBuilder {
  static success<T>(data: T, correlationId?: string): ApiResponse<T> {
    return {
      success: true,
      data,
      timestamp: new Date().toISOString(),
      correlationId
    };
  }

  static error(message: string, details?: any, correlationId?: string): ApiResponse {
    return {
      success: false,
      error: {
        message,
        details
      },
      timestamp: new Date().toISOString(),
      correlationId
    };
  }
}
