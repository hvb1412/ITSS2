import { HttpError } from '../utils/http.js';
import { quizVersion } from './quiz-settings.js';

const isId = (value) => Number.isSafeInteger(value) && value > 0;

export function validateAnswers(body, questions) {
  if (body?.version !== quizVersion) {
    throw new HttpError(400, 'Phiên bản bài test đã thay đổi. Bạn hãy bắt đầu lại.');
  }
  if (!Array.isArray(body.answers) || body.answers.length !== questions.length) {
    throw new HttpError(400, 'Bạn cần trả lời đầy đủ tất cả câu hỏi.');
  }

  const questionsById = new Map(questions.map((question) => [question.id, question]));
  const selected = new Map();
  for (const answer of body.answers) {
    const id = answer?.questionId;
    const question = questionsById.get(id);
    if (!question) throw new HttpError(400, 'Có câu hỏi không thuộc bộ câu hỏi hiện tại.');
    if (selected.has(id)) throw new HttpError(400, 'Mỗi câu hỏi chỉ được gửi một lần.');
    selected.set(id, validateSelection(answer, question));
  }

  return questions.map(({ id, group, criterion, type }) => ({
    group, criterion, type, options: selected.get(id),
  }));
}

function validateSelection(answer, question) {
  if (question.type === 'LIKERT_SCALE') {
    const level = answer.value;
    const option = question.options.find((option) => option.value === level);
    if (Object.hasOwn(answer, 'optionIds') || !Number.isInteger(level) || level < 1 || level > 5 || !option) {
      throw new HttpError(400, 'Mức độ đồng ý phải là một số nguyên từ 1 đến 5.');
    }
    return [option];
  }

  if (Object.hasOwn(answer, 'value') || !Array.isArray(answer.optionIds) || !answer.optionIds.length ||
      !answer.optionIds.every(isId)) {
    throw new HttpError(400, 'Danh sách lựa chọn không hợp lệ.');
  }
  const ids = new Set(answer.optionIds);
  if (question.type === 'SINGLE_CHOICE' && ids.size !== 1) {
    throw new HttpError(400, 'Câu hỏi này chỉ chấp nhận một lựa chọn.');
  }
  if (question.maxSelections !== null && ids.size > question.maxSelections) {
    throw new HttpError(400, 'Số lựa chọn vượt giới hạn của câu hỏi.');
  }
  const options = question.options.filter(({ id }) => ids.has(id));
  if (options.length !== ids.size) throw new HttpError(400, 'Có lựa chọn không thuộc câu hỏi tương ứng.');
  if (options.length > 1 && options.some(({ isExclusive }) => isExclusive)) {
    throw new HttpError(400, 'Lựa chọn này phải được chọn riêng.');
  }
  return options;
}
