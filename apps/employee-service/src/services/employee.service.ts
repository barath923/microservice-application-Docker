import { supabase } from '../config/supabase';
import axios from 'axios';
import {
  CreateEmployeeDto,
  UpdateEmployeeDto,
  UpdateEmployeeStatusDto,
  Employee,
  EmployeeListQuery,
  PaginatedResponse,
  EmployeeStatus,
  NotificationEventType
} from '@emp-ms/shared';
import { eventBus } from '../utils/event-bus';

const DEPARTMENT_SERVICE_URL = process.env.DEPARTMENT_SERVICE_URL || 'http://localhost:3003';

export class EmployeeService {
  async create(dto: CreateEmployeeDto, userId: string, username: string): Promise<Employee> {
    await this.validateDepartment(dto.departmentId);

    const { data: existingCode } = await supabase
      .from('employees')
      .select('id')
      .eq('employee_code', dto.employeeCode)
      .maybeSingle();

    if (existingCode) {
      throw new Error('Employee code already exists');
    }

    const { data: existingEmail } = await supabase
      .from('employees')
      .select('id')
      .eq('email', dto.email)
      .maybeSingle();

    if (existingEmail) {
      throw new Error('Email already exists');
    }

    const { data, error } = await supabase
      .from('employees')
      .insert({
        employee_code: dto.employeeCode,
        full_name: dto.fullName,
        email: dto.email,
        phone: dto.phone,
        department_id: dto.departmentId,
        title: dto.title,
        salary: dto.salary,
        status: dto.status || EmployeeStatus.ACTIVE,
        created_by: userId,
        updated_by: userId
      })
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    eventBus.publish({
      type: NotificationEventType.EMPLOYEE_CREATED,
      employeeId: data.id,
      employeeName: data.full_name,
      employeeEmail: data.email,
      timestamp: new Date(),
      performedBy: username
    });

    return data;
  }

  async findAll(query: EmployeeListQuery): Promise<PaginatedResponse<Employee>> {
    const page = query.page || 1;
    const size = query.size || 10;
    const offset = (page - 1) * size;

    let queryBuilder = supabase
      .from('employees')
      .select('*', { count: 'exact' })
      .eq('is_deleted', false);

    if (query.q) {
      queryBuilder = queryBuilder.or(
        `full_name.ilike.%${query.q}%,email.ilike.%${query.q}%,employee_code.ilike.%${query.q}%`
      );
    }

    if (query.departmentId) {
      queryBuilder = queryBuilder.eq('department_id', query.departmentId);
    }

    if (query.status) {
      queryBuilder = queryBuilder.eq('status', query.status);
    }

    if (query.sort) {
      const [field, order] = query.sort.split(':');
      queryBuilder = queryBuilder.order(field, { ascending: order === 'asc' });
    } else {
      queryBuilder = queryBuilder.order('created_at', { ascending: false });
    }

    const { data, error, count } = await queryBuilder
      .range(offset, offset + size - 1);

    if (error) {
      throw new Error(error.message);
    }

    return {
      data: data || [],
      total: count || 0,
      page,
      size,
      totalPages: Math.ceil((count || 0) / size)
    };
  }

  async findById(id: string): Promise<Employee> {
    const { data, error } = await supabase
      .from('employees')
      .select('*')
      .eq('id', id)
      .eq('is_deleted', false)
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }

    if (!data) {
      throw new Error('Employee not found');
    }

    return data;
  }

  async update(id: string, dto: UpdateEmployeeDto, userId: string, username: string): Promise<Employee> {
    const existing: any = await this.findById(id);

    if (dto.departmentId && dto.departmentId !== existing.department_id) {
      await this.validateDepartment(dto.departmentId);
    }

    if (dto.employeeCode && dto.employeeCode !== existing.employee_code) {
      const { data: existingCode } = await supabase
        .from('employees')
        .select('id')
        .eq('employee_code', dto.employeeCode)
        .neq('id', id)
        .maybeSingle();

      if (existingCode) {
        throw new Error('Employee code already exists');
      }
    }

    if (dto.email && dto.email !== existing.email) {
      const { data: existingEmail } = await supabase
        .from('employees')
        .select('id')
        .eq('email', dto.email)
        .neq('id', id)
        .maybeSingle();

      if (existingEmail) {
        throw new Error('Email already exists');
      }
    }

    const updateData: any = {
      updated_by: userId,
      updated_at: new Date().toISOString()
    };

    if (dto.employeeCode !== undefined) updateData.employee_code = dto.employeeCode;
    if (dto.fullName !== undefined) updateData.full_name = dto.fullName;
    if (dto.email !== undefined) updateData.email = dto.email;
    if (dto.phone !== undefined) updateData.phone = dto.phone;
    if (dto.departmentId !== undefined) updateData.department_id = dto.departmentId;
    if (dto.title !== undefined) updateData.title = dto.title;
    if (dto.salary !== undefined) updateData.salary = dto.salary;
    if (dto.status !== undefined) updateData.status = dto.status;

    const { data, error } = await supabase
      .from('employees')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    eventBus.publish({
      type: NotificationEventType.EMPLOYEE_UPDATED,
      employeeId: data.id,
      employeeName: data.full_name,
      employeeEmail: data.email,
      timestamp: new Date(),
      performedBy: username
    });

    return data;
  }

  async updateStatus(id: string, dto: UpdateEmployeeStatusDto, userId: string): Promise<Employee> {
    const { data, error } = await supabase
      .from('employees')
      .update({
        status: dto.status,
        updated_by: userId,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .eq('is_deleted', false)
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    if (!data) {
      throw new Error('Employee not found');
    }

    return data;
  }

  async delete(id: string, userId: string, username: string): Promise<{ message: string }> {
    const existing: any = await this.findById(id);

    const { error } = await supabase
      .from('employees')
      .update({
        is_deleted: true,
        updated_by: userId,
        updated_at: new Date().toISOString()
      })
      .eq('id', id);

    if (error) {
      throw new Error(error.message);
    }

    eventBus.publish({
      type: NotificationEventType.EMPLOYEE_DELETED,
      employeeId: existing.id,
      employeeName: existing.full_name,
      employeeEmail: existing.email,
      timestamp: new Date(),
      performedBy: username
    });

    return { message: 'Employee deleted successfully' };
  }

  private async validateDepartment(departmentId: string): Promise<void> {
    try {
      const response = await axios.get(`${DEPARTMENT_SERVICE_URL}/departments/${departmentId}`);
      if (!response.data.success) {
        throw new Error('Department not found');
      }
    } catch (error) {
      throw new Error('Department not found');
    }
  }
}
