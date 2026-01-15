/**
 * API helper utilities for consistent error handling and retries
 */

export interface ApiError {
  message: string;
  status?: number;
  retryable: boolean;
}

export function parseApiError(error: unknown, response?: Response): ApiError {
  if (error instanceof Error) {
    // Network errors or fetch failures
    return {
      message: error.message || 'Network error occurred',
      retryable: true,
    };
  }

  if (response) {
    const status = response.status;
    let message = 'An error occurred';
    let retryable = false;

    switch (status) {
      case 404:
        message = 'Resource not found';
        retryable = false;
        break;
      case 400:
        message = 'Invalid request';
        retryable = false;
        break;
      case 401:
      case 403:
        message = 'Permission denied';
        retryable = false;
        break;
      case 500:
        message = 'Server error';
        retryable = true;
        break;
      case 503:
        message = 'Service temporarily unavailable';
        retryable = true;
        break;
      default:
        message = `Request failed (${status})`;
        retryable = status >= 500;
    }

    return { message, status, retryable };
  }

  return {
    message: 'Unknown error occurred',
    retryable: true,
  };
}

export async function fetchWithRetry(
  url: string,
  options: RequestInit = {},
  maxRetries = 2,
): Promise<Response> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(url, options);

      // Retry on 503 or network errors
      if (response.status === 503 && attempt < maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)));
        continue;
      }

      return response;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error('Network error');
      if (attempt < maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)));
        continue;
      }
    }
  }

  throw lastError || new Error('Request failed after retries');
}
