import { HttpError } from '../utils/http.js';

export function errorHandler(error, _request, response, next) {
  if (response.headersSent) return next(error);
  if (error instanceof HttpError) {
    return response.status(error.status).json({ success: false, message: error.message });
  }
  if (error.type === 'entity.parse.failed' || error.type === 'entity.too.large') {
    return response.status(400).json({ success: false, message: 'Dữ liệu JSON không hợp lệ hoặc quá lớn.' });
  }
  console.error('Lỗi API:', error.code ?? error.name);
  return response.status(500).json({ success: false, message: 'Có lỗi hệ thống. Vui lòng thử lại.' });
}
