export interface ApiError {
  type: string;
  message: string;
}

export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly type = 'UnknownError',
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

/** Разбирает тело ошибки API, если оно не JSON — возвращает запасное сообщение */
export async function parseApiError(response: Response): Promise<ApiError> {
  try {
    const body = (await response.json()) as Partial<ApiError>;

    if (typeof body.message === 'string' && body.message.length > 0) {
      return {
        type:
          typeof body.type === 'string' && body.type.length > 0
            ? body.type
            : 'UnknownError',
        message: body.message,
      };
    }
  } catch {
    // Ответ не JSON — используем запасное сообщение
  }

  return {
    type: 'UnknownError',
    message: `Ошибка запроса: ${response.status}`,
  };
}

/** Превращает неуспешный HTTP-ответ в ошибку с типом бизнес-ошибки */
export async function toHttpError(response: Response): Promise<HttpError> {
  const error = await parseApiError(response);

  return new HttpError(response.status, error.message, error.type);
}
