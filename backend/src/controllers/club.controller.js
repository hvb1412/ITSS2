import { compareClubs, getClub, listClubs } from '../services/club.service.js';
import { HttpError, idParam, ok } from '../utils/http.js';

const filters = {
  category: ['technology', 'language', 'skills', 'arts', 'sports', 'volunteer'],
  scheduleDay: ['weekday', 'weekend', 'flexible'],
  feeRange: ['free', 'under_100k', '100k_to_300k', 'over_300k'],
  commitment: ['low', 'medium', 'high'],
};

export async function list(request, response) {
  const { search = '' } = request.query;
  if (typeof search !== 'string' || search.length > 150 || search.includes('\0')) {
    throw new HttpError(400, 'Từ khóa tìm kiếm không hợp lệ.');
  }
  for (const [key, allowed] of Object.entries(filters)) {
    const value = request.query[key];
    if (value != null && !allowed.includes(value)) throw new HttpError(400, 'Giá trị bộ lọc không hợp lệ.');
  }
  ok(response, await listClubs({ ...request.query, search: search.trim() }));
}

export async function detail(request, response) {
  ok(response, await getClub(idParam(request.params.id)));
}

export async function compare(request, response) {
  const input = request.query.ids;
  if (typeof input !== 'string') throw new HttpError(400, 'Hãy chọn 2 hoặc 3 câu lạc bộ để so sánh.');
  const parts = input.split(',');
  if (parts.length < 2 || parts.length > 3) {
    throw new HttpError(400, 'Hãy chọn 2 hoặc 3 câu lạc bộ để so sánh.');
  }
  const ids = parts.map(idParam);
  if (new Set(ids).size !== ids.length) throw new HttpError(400, 'Danh sách có câu lạc bộ trùng.');
  ok(response, await compareClubs(ids));
}
