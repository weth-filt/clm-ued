import 'dotenv/config';
import { app } from './app';

const port = Number(process.env.PORT || 4000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT không hợp lệ');
}
app.listen(port, () => console.log(`CLM API: http://localhost:${port}/api/health`));
