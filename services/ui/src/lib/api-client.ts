/**
 * Typed HTTP client for the GCR FastAPI backend.
 *
 * All network calls from the UI should go through this module so that base
 * URL configuration, default headers, and error normalisation live in one
 * place. The Vite dev server proxies `/api/*` to `http://localhost:8000`
 * during local development (see `vite.config.ts`), so callers never need to
 * know the absolute backend URL.
 */

// ---------------------------------------------------------------------------
// Error types
// ---------------------------------------------------------------------------

/**
 * Thrown when the API returns a non-2xx HTTP status code.
 *
 * Carries the raw HTTP status so callers can branch on specific codes
 * (e.g. 401 → redirect to login, 422 → show validation errors).
 */
export class ApiResponseError extends Error {
  // `declare` is required by erasableSyntaxOnly — fields set via the constructor
  // must not emit field-initialisation code, only type information.
  declare readonly httpStatus: number
  declare readonly endpoint: string

  constructor(httpStatus: number, endpoint: string, message: string) {
    super(message)
    this.name = 'ApiResponseError'
    this.httpStatus = httpStatus
    this.endpoint = endpoint
  }
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

const API_BASE_PATH = '/api'

/**
 * Build a full API URL by joining the base path with the given endpoint path.
 *
 * @param endpointPath - Path relative to the API root, e.g. `"/health"`.
 * @returns The full path string ready to pass to `fetch`.
 */
function buildApiUrl(endpointPath: string): string {
  return `${API_BASE_PATH}${endpointPath}`
}

/**
 * Execute a fetch request and normalise errors into typed exceptions.
 *
 * Handles JSON deserialisation and raises {@link ApiResponseError} for any
 * non-2xx response so callers never need to inspect `response.ok` themselves.
 *
 * @param endpointPath - API endpoint path relative to the base, e.g. `"/health"`.
 * @param fetchOptions - Standard `RequestInit` options forwarded to `fetch`.
 * @returns The parsed JSON response body cast to `T`.
 * @throws {ApiResponseError} If the server returns a non-2xx status.
 */
async function request<T>(endpointPath: string, fetchOptions: RequestInit = {}): Promise<T> {
  const fullUrl = buildApiUrl(endpointPath)

  const response = await fetch(fullUrl, {
    headers: {
      'Content-Type': 'application/json',
      ...fetchOptions.headers,
    },
    ...fetchOptions,
  })

  if (!response.ok) {
    const responseBodyText = await response.text().catch(() => '(no body)')
    throw new ApiResponseError(
      response.status,
      endpointPath,
      `HTTP ${response.status} from ${endpointPath}: ${responseBodyText}`,
    )
  }

  return response.json() as Promise<T>
}

// ---------------------------------------------------------------------------
// Public API surface
// ---------------------------------------------------------------------------

/** Response shape returned by `GET /api/health`. */
export interface HealthCheckResponse {
  status: string
}

/**
 * Fetch the API health check endpoint.
 *
 * Useful for confirming the backend is reachable before presenting the UI.
 *
 * @returns The parsed health response object.
 */
export async function fetchHealthCheck(): Promise<HealthCheckResponse> {
  return request<HealthCheckResponse>('/health')
}
