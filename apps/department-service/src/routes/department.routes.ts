import { Router } from 'express';
import { DepartmentService } from '../services/department.service';
import { extractUserContext, requireRole, AuthRequest } from '../middleware/auth.middleware';
import { ResponseBuilder } from '@emp-ms/shared';

const router = Router();
const departmentService = new DepartmentService();

router.use(extractUserContext);

router.post('/', requireRole('ADMIN'), async (req: AuthRequest, res) => {
  try {
    const result = await departmentService.create(req.body);
    res.status(201).json(ResponseBuilder.success(result));
  } catch (error: any) {
    res.status(400).json(ResponseBuilder.error(error.message));
  }
});

router.get('/', async (req, res) => {
  try {
    const result = await departmentService.findAll();
    res.json(ResponseBuilder.success(result));
  } catch (error: any) {
    res.status(500).json(ResponseBuilder.error(error.message));
  }
});

router.get('/:id', async (req, res) => {
  try {
    const result = await departmentService.findById(req.params.id);
    res.json(ResponseBuilder.success(result));
  } catch (error: any) {
    res.status(404).json(ResponseBuilder.error(error.message));
  }
});

router.put('/:id', requireRole('ADMIN'), async (req, res) => {
  try {
    const result = await departmentService.update(req.params.id, req.body);
    res.json(ResponseBuilder.success(result));
  } catch (error: any) {
    res.status(400).json(ResponseBuilder.error(error.message));
  }
});

router.delete('/:id', requireRole('ADMIN'), async (req, res) => {
  try {
    const result = await departmentService.delete(req.params.id);
    res.json(ResponseBuilder.success(result));
  } catch (error: any) {
    res.status(400).json(ResponseBuilder.error(error.message));
  }
});

export default router;
