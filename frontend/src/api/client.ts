import axios from 'axios'

interface SuccessResponse<T> { success: true; data: T }
interface ErrorResponse { success: false; message: string }

export const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  timeout: 10000,
})

export async function get<T>(path: string, signal?: AbortSignal): Promise<T> {
  const { data } = await client.get<SuccessResponse<T>>(path, { signal })
  return data.data
}

export async function post<T>(path: string, body: unknown, signal?: AbortSignal): Promise<T> {
  const { data } = await client.post<SuccessResponse<T>>(path, body, { signal })
  return data.data
}

export function apiError(error: unknown) {
  if (axios.isAxiosError<ErrorResponse>(error)) {
    return {
      message: error.response?.data?.message || 'Không thể kết nối đến ClubMatch. Vui lòng thử lại.',
      status: error.response?.status,
    }
  }
  return { message: 'Có lỗi xảy ra. Vui lòng thử lại.', status: undefined }
}
