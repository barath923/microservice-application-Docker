import { Router } from 'express';
import axios from 'axios';
import { authMiddleware, AuthRequest } from '../middleware/auth.middleware';
import { ResponseBuilder } from '@emp-ms/shared';

const router = Router();

const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL || 'http://localhost:3001';
const EMPLOYEE_SERVICE_URL = process.env.EMPLOYEE_SERVICE_URL || 'http://localhost:3002';
const DEPARTMENT_SERVICE_URL = process.env.DEPARTMENT_SERVICE_URL || 'http://localhost:3003';
const NOTIFICATION_SERVICE_URL = process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:3004';

router.post('/auth/login', async (req, res) => {
  try {
    const response = await axios.post(`${AUTH_SERVICE_URL}/auth/login`, req.body);
    res.json(response.data);
  } catch (error: any) {
    const status = error.response?.status || 500;
    res.status(status).json(error.response?.data || ResponseBuilder.error('Service unavailable'));
  }
});

router.post('/auth/register', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const response = await axios.post(`${AUTH_SERVICE_URL}/auth/register`, req.body, {
      headers: {
        'authorization': req.headers.authorization
      }
    });
    res.status(response.status).json(response.data);
  } catch (error: any) {
    const status = error.response?.status || 500;
    res.status(status).json(error.response?.data || ResponseBuilder.error('Service unavailable'));
  }
});

router.get('/auth/me', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const response = await axios.get(`${AUTH_SERVICE_URL}/auth/me`, {
      headers: {
        'authorization': req.headers.authorization
      }
    });
    res.json(response.data);
  } catch (error: any) {
    const status = error.response?.status || 500;
    res.status(status).json(error.response?.data || ResponseBuilder.error('Service unavailable'));
  }
});

router.use('/employees', authMiddleware);
router.all('/employees*', async (req: AuthRequest, res) => {
  try {
    const url = `${EMPLOYEE_SERVICE_URL}${req.originalUrl}`;
    const response = await axios({
      method: req.method,
      url,
      data: req.body,
      headers: {
        'x-user-id': req.headers['x-user-id'],
        'x-username': req.headers['x-username'],
        'x-user-role': req.headers['x-user-role'],
        'x-correlation-id': req.correlationId,
        'content-type': 'application/json'
      },
      params: req.query
    });
    res.status(response.status).json(response.data);
  } catch (error: any) {
    const status = error.response?.status || 500;
    res.status(status).json(error.response?.data || ResponseBuilder.error('Service unavailable'));
  }
});

router.use('/departments', authMiddleware);
router.all('/departments*', async (req: AuthRequest, res) => {
  try {
    const url = `${DEPARTMENT_SERVICE_URL}${req.originalUrl}`;
    const response = await axios({
      method: req.method,
      url,
      data: req.body,
      headers: {
        'x-user-id': req.headers['x-user-id'],
        'x-username': req.headers['x-username'],
        'x-user-role': req.headers['x-user-role'],
        'x-correlation-id': req.correlationId,
        'content-type': 'application/json'
      }
    });
    res.status(response.status).json(response.data);
  } catch (error: any) {
    const status = error.response?.status || 500;
    res.status(status).json(error.response?.data || ResponseBuilder.error('Service unavailable'));
  }
});

router.get('/notifications*', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const url = `${NOTIFICATION_SERVICE_URL}${req.originalUrl.replace('/api', '')}`;
    const response = await axios({
      method: req.method,
      url,
      params: req.query
    });
    res.json(response.data);
  } catch (error: any) {
    const status = error.response?.status || 500;
    res.status(status).json(error.response?.data || ResponseBuilder.error('Service unavailable'));
  }
});

export default router;
