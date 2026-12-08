import { listQuestions, matchClubs } from '../services/quiz.service.js';
import { ok } from '../utils/http.js';

export async function questions(_request, response) {
  ok(response, await listQuestions());
}

export async function match(request, response) {
  ok(response, await matchClubs(request.body));
}
