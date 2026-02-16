import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import departmentRoutes from './routes/department.routes';

dotenv.config({ path: '../../.env' });

const app = express();
const PORT = process.env.DEPARTMENT_SERVICE_PORT || 3003;

app.use(cors());
app.use(express.json());

app.use('/departments', departmentRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'department-service' });
});

app.listen(PORT, () => {
  console.log(`Department Service running on port ${PORT}`);
});

export default app;
