import { Router } from 'express';
import { NotificationService } from '../services/notification.service';
import { ResponseBuilder } from '@emp-ms/shared';

const router = Router();
const notificationService = new NotificationService();

router.post('/events', async (req, res) => {
  try {
    await notificationService.handleEmployeeEvent(req.body);
    res.status(200).json(ResponseBuilder.success({ message: 'Event processed' }));
  } catch (error: any) {
    res.status(500).json(ResponseBuilder.error(error.message));
  }
});

router.get('/notifications', async (req, res) => {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
    const result = await notificationService.getNotifications(limit);
    res.json(ResponseBuilder.success(result));
  } catch (error: any) {
    res.status(500).json(ResponseBuilder.error(error.message));
  }
});

router.get('/notifications/employee/:employeeId', async (req, res) => {
  try {
    const result = await notificationService.getNotificationsByEmployee(req.params.employeeId);
    res.json(ResponseBuilder.success(result));
  } catch (error: any) {
    res.status(500).json(ResponseBuilder.error(error.message));
  }
});

export default router;
