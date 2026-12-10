/** The `error` payload of every non-2xx API response: `{ error: { code, message } }`. */
export interface ApiErrorBody {
  code: string
  message: string
}
