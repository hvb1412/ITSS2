import express from 'express';
import cors from 'cors';
import router from './routes/index.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { HttpError } from './utils/http.js';

const app = express();
app.disable('x-powered-by');

const origin = (process.env.FRONTEND_URL ?? 'http://localhost:5173').replace(/\/$/, '');
app.use(cors({ origin, methods: ['GET', 'POST', 'OPTIONS'] }));
app.use(express.json({ limit: '32kb' }));
app.use('/api', router);
app.use((_request, _response, next) => next(new HttpError(404, 'Không tìm thấy đường dẫn API.')));
app.use(errorHandler);

export default app;
