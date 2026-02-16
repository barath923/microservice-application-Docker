import axios from 'axios';
import { NotificationEvent } from '@emp-ms/shared';

const NOTIFICATION_SERVICE_URL = process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:3004';

class EventBus {
  async publish(event: NotificationEvent) {
    try {
      await axios.post(`${NOTIFICATION_SERVICE_URL}/events`, event);
      console.log(`Event published: ${event.type} for employee ${event.employeeName}`);
    } catch (error) {
      console.error('Failed to publish event:', error);
    }
  }
}

export const eventBus = new EventBus();
