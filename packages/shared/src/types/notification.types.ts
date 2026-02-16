export enum NotificationEventType {
  EMPLOYEE_CREATED = 'EMPLOYEE_CREATED',
  EMPLOYEE_UPDATED = 'EMPLOYEE_UPDATED',
  EMPLOYEE_DELETED = 'EMPLOYEE_DELETED'
}

export interface NotificationEvent {
  type: NotificationEventType;
  employeeId: string;
  employeeName: string;
  employeeEmail: string;
  timestamp: Date;
  performedBy: string;
}
