import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import proxyRoutes from './routes/proxy.routes';
import { correlationMiddleware } from './middleware/correlation.middleware';

dotenv.config({ path: '../../.env' });

const app = express();
const PORT = process.env.API_GATEWAY_PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(correlationMiddleware);

app.use('/api', proxyRoutes);

app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'api-gateway',
    timestamp: new Date().toISOString()
  });
});

app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Gateway Error:', err);
  res.status(500).json({
    success: false,
    error: {
      message: 'Internal gateway error',
      details: err.message
    },
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`API Gateway running on port ${PORT}`);
  console.log(`Available routes:`);
  console.log(`  - POST   /api/auth/login`);
  console.log(`  - POST   /api/auth/register`);
  console.log(`  - GET    /api/auth/me`);
  console.log(`  - *      /api/employees`);
  console.log(`  - *      /api/departments`);
  console.log(`  - GET    /api/notifications`);
});

export default app;
