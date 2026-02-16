import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import employeeRoutes from './routes/employee.routes';

dotenv.config({ path: '../../.env' });

const app = express();
const PORT = process.env.EMPLOYEE_SERVICE_PORT || 3002;

app.use(cors());
app.use(express.json());

app.use('/employees', employeeRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'employee-service' });
});

app.listen(PORT, () => {
  console.log(`Employee Service running on port ${PORT}`);
});

export default app;
