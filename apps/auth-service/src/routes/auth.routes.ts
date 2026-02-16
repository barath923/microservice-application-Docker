import { Router } from 'express';
import { AuthService } from '../services/auth.service';
import { authMiddleware, requireRole, AuthRequest } from '../middleware/auth.middleware';
import { ResponseBuilder } from '@emp-ms/shared';

const router = Router();
const authService = new AuthService();

router.post('/login', async (req, res) => {
  try {
    const result = await authService.login(req.body);
    res.json(ResponseBuilder.success(result));
  } catch (error: any) {
    res.status(401).json(ResponseBuilder.error(error.message));
  }
});

router.post('/register', authMiddleware, requireRole('ADMIN'), async (req: AuthRequest, res) => {
  try {
    const result = await authService.register(req.body, req.user!.userId);
    res.status(201).json(ResponseBuilder.success(result));
  } catch (error: any) {
    res.status(400).json(ResponseBuilder.error(error.message));
  }
});

router.get('/me', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const result = await authService.getMe(req.user!.userId);
    res.json(ResponseBuilder.success(result));
  } catch (error: any) {
    res.status(404).json(ResponseBuilder.error(error.message));
  }
});

router.post('/verify', async (req, res) => {
  try {
    const { token } = req.body;
    const payload = authService.verifyToken(token);
    res.json(ResponseBuilder.success(payload));
  } catch (error: any) {
    res.status(401).json(ResponseBuilder.error(error.message));
  }
});

export default router;
