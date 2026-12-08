import app from './app.js';
import pool from './database/connection.js';

const port = Number(process.env.PORT ?? 3000);

try {
  await pool.query('SELECT 1');
  const server = app.listen(port, '0.0.0.0');
  server.once('listening', () => {
    console.log('ClubMatch API đang chạy tại http://localhost:' + server.address().port + '/api');
  });
  server.once('error', async (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error('Cổng ' + port + ' đang được sử dụng (EADDRINUSE). Hãy dừng tiến trình đang giữ cổng rồi thử lại.');
    } else {
      console.error('Không thể mở cổng Backend.', error.code ?? error.name);
    }
    await pool.end();
    process.exitCode = 1;
  });
  function shutdown() {
    server.close(() => void pool.end());
  }
  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
} catch (error) {
  console.error('Không thể kết nối PostgreSQL. Kiểm tra DATABASE_URL và trạng thái database.', error.code ?? error.name);
  await pool.end();
  process.exitCode = 1;
}
