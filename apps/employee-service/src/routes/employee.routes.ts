import { Router } from 'express';
import { EmployeeService } from '../services/employee.service';
import { extractUserContext, requireRole, AuthRequest } from '../middleware/auth.middleware';
import { ResponseBuilder } from '@emp-ms/shared';

const router = Router();
const employeeService = new EmployeeService();

router.use(extractUserContext);

router.post('/', requireRole('ADMIN', 'HR'), async (req: AuthRequest, res) => {
  try {
    const result = await employeeService.create(req.body, req.user!.userId, req.user!.username);
    res.status(201).json(ResponseBuilder.success(result));
  } catch (error: any) {
    res.status(400).json(ResponseBuilder.error(error.message));
  }
});

router.get('/', async (req, res) => {
  try {
    const query = {
      q: req.query.q as string,
      departmentId: req.query.departmentId as string,
      status: req.query.status as any,
      page: req.query.page ? parseInt(req.query.page as string) : undefined,
      size: req.query.size ? parseInt(req.query.size as string) : undefined,
      sort: req.query.sort as string
    };
    const result = await employeeService.findAll(query);
    res.json(ResponseBuilder.success(result));
  } catch (error: any) {
    res.status(500).json(ResponseBuilder.error(error.message));
  }
});

router.get('/:id', async (req, res) => {
  try {
    const result = await employeeService.findById(req.params.id);
    res.json(ResponseBuilder.success(result));
  } catch (error: any) {
    res.status(404).json(ResponseBuilder.error(error.message));
  }
});

router.put('/:id', requireRole('ADMIN', 'HR'), async (req: AuthRequest, res) => {
  try {
    const result = await employeeService.update(req.params.id, req.body, req.user!.userId, req.user!.username);
    res.json(ResponseBuilder.success(result));
  } catch (error: any) {
    res.status(400).json(ResponseBuilder.error(error.message));
  }
});

router.patch('/:id/status', requireRole('ADMIN', 'HR'), async (req: AuthRequest, res) => {
  try {
    const result = await employeeService.updateStatus(req.params.id, req.body, req.user!.userId);
    res.json(ResponseBuilder.success(result));
  } catch (error: any) {
    res.status(400).json(ResponseBuilder.error(error.message));
  }
});

router.delete('/:id', requireRole('ADMIN', 'HR'), async (req: AuthRequest, res) => {
  try {
    const result = await employeeService.delete(req.params.id, req.user!.userId, req.user!.username);
    res.json(ResponseBuilder.success(result));
  } catch (error: any) {
    res.status(400).json(ResponseBuilder.error(error.message));
  }
});

export default router;
