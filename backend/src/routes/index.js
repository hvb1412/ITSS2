import { Router } from 'express';
import pool from '../database/connection.js';
import * as club from '../controllers/club.controller.js';
import * as quiz from '../controllers/quiz.controller.js';
import { listReviews, addReview } from '../controllers/review.controller.js';
import { addReport } from '../controllers/report.controller.js';
import { HttpError, ok } from '../utils/http.js';

const router = Router();

router.get('/health', async (_request, response) => {
  try {
    await pool.query('SELECT 1');
  } catch {
    throw new HttpError(503, 'PostgreSQL tạm thời không khả dụng.');
  }
  ok(response, { status: 'ok', database: 'connected' });
});

router.get('/clubs', club.list);
router.get('/clubs/compare', club.compare);
router.get('/clubs/:id', club.detail);
router.get('/clubs/:id/reviews', listReviews);
router.post('/clubs/:id/reviews', addReview);
router.post('/clubs/:id/reports', addReport);
router.get('/quiz/questions', quiz.questions);
router.post('/quiz/match', quiz.match);

export default router;
