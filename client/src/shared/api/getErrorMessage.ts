// Error shape produced by axiosBaseQuery (see baseApi.ts) and thrown by `.unwrap()`
type ApiError = { status?: number; data?: unknown };

const isApiError = (err: unknown): err is ApiError =>
  typeof err === "object" && err !== null && "data" in err;

/** Server answers either { message } or an express-validator errors array */
export const getErrorMessage = (err: unknown): string => {
  if (isApiError(err)) {
    const { data, status } = err;
    if (Array.isArray(data) && data[0]?.msg) return data[0].msg;
    if (typeof data === "object" && data !== null && "message" in data) {
      return String((data as { message: unknown }).message);
    }
    if (status) return `Ошибка сервера (${status})`;
  }
  return "Что-то пошло не так";
};
