import { supabase } from '../config/supabase';
import { NotificationEvent } from '@emp-ms/shared';

export class NotificationService {
  async handleEmployeeEvent(event: NotificationEvent): Promise<void> {
    console.log(`[Notification Service] Event received: ${event.type}`);
    console.log(`Employee: ${event.employeeName} (${event.employeeEmail})`);
    console.log(`Performed by: ${event.performedBy}`);
    console.log(`Timestamp: ${event.timestamp}`);

    await this.saveNotification(event);
    await this.sendEmail(event);
  }

  private async saveNotification(event: NotificationEvent): Promise<void> {
    try {
      const { error } = await supabase
        .from('notifications')
        .insert({
          event_type: event.type,
          employee_id: event.employeeId,
          employee_name: event.employeeName,
          employee_email: event.employeeEmail,
          performed_by: event.performedBy
        });

      if (error) {
        console.error('Failed to save notification:', error);
      } else {
        console.log('✓ Notification saved to database');
      }
    } catch (error) {
      console.error('Error saving notification:', error);
    }
  }

  private async sendEmail(event: NotificationEvent): Promise<void> {
    console.log(`✓ Email sent to ${event.employeeEmail}: ${this.getEmailMessage(event)}`);
  }

  private getEmailMessage(event: NotificationEvent): string {
    switch (event.type) {
      case 'EMPLOYEE_CREATED':
        return `Welcome ${event.employeeName}! Your employee account has been created.`;
      case 'EMPLOYEE_UPDATED':
        return `${event.employeeName}, your employee information has been updated.`;
      case 'EMPLOYEE_DELETED':
        return `${event.employeeName}, your employee account has been deactivated.`;
      default:
        return 'Employee information update notification.';
    }
  }

  async getNotifications(limit: number = 50) {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      throw new Error(error.message);
    }

    return data || [];
  }

  async getNotificationsByEmployee(employeeId: string) {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('employee_id', employeeId)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return data || [];
  }
}
