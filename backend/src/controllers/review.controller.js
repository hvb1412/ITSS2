import { createReview, getReviews } from '../services/review.service.js';
import { HttpError, idParam, ok, requiredText } from '../utils/http.js';

export async function listReviews(request, response) {
  ok(response, await getReviews(idParam(request.params.id)));
}

export async function addReview(request, response) {
  const clubId = idParam(request.params.id);
  const { reviewerName, reviewerRole, rating, comment } = request.body ?? {};
  const name = requiredText(reviewerName, 'Họ và tên', 100);
  if (!['current_member', 'former_member'].includes(reviewerRole)) {
    throw new HttpError(400, 'Hãy chọn vai trò hợp lệ.');
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new HttpError(400, 'Số sao phải là số nguyên từ 1 đến 5.');
  }
  const review = await createReview(clubId, {
    reviewerName: name, reviewerRole, rating, comment: requiredText(comment, 'Nhận xét', 500),
  });
  ok(response, review, 201);
}
