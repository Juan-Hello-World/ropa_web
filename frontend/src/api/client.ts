const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api/v1';

export class ApiError extends Error {
  status: number;
  traceId?: string | null;
  fieldErrors?: Record<string, string>;

  constructor(
    status: number,
    message: string,
    traceId?: string | null,
    fieldErrors?: Record<string, string>
  ) {
    super(message);
    this.status = status;
    this.traceId = traceId;
    this.fieldErrors = fieldErrors;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { token?: string | null } = {}
): Promise<T> {
  const { token, headers, ...rest } = options;

  const response = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });

  const traceId = response.headers.get('X-Trace-Id');
  const text = await response.text();
  let data: Record<string, unknown> | null = null;
  try {
    data = text ? (JSON.parse(text) as Record<string, unknown>) : null;
  } catch {
    data = null;
  }

  if (!response.ok) {
    if (response.status === 429) {
      throw new ApiError(
        429,
        (data?.message as string) || 'Demasiadas peticiones. Intenta nuevamente en 1 minuto.',
        traceId
      );
    }

    if (response.status === 400 && data?.details && typeof data.details === 'object') {
      const fieldErrors = data.details as Record<string, string>;
      const firstDetail = Object.values(fieldErrors)[0];
      throw new ApiError(400, firstDetail || 'Revisa los campos del formulario.', traceId, fieldErrors);
    }

    if (response.status >= 500) {
      const baseMsg = 'Ocurrió un error interno en el servidor.';
      const msg = traceId ? `${baseMsg} (Código de soporte: ${traceId})` : baseMsg;
      throw new ApiError(response.status, msg, traceId);
    }

    const msg =
      (data && ((data.message || data.detail || data.error) as string)) ||
      `Error ${response.status}`;
    throw new ApiError(response.status, msg, traceId);
  }

  return data as T;
}