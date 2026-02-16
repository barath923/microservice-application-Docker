import { supabase } from '../config/supabase';
import { CreateDepartmentDto, UpdateDepartmentDto, Department } from '@emp-ms/shared';

export class DepartmentService {
  async create(dto: CreateDepartmentDto): Promise<Department> {
    const { data, error } = await supabase
      .from('departments')
      .insert({
        name: dto.name,
        description: dto.description || ''
      })
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  async findAll(): Promise<Department[]> {
    const { data, error } = await supabase
      .from('departments')
      .select('*')
      .order('name', { ascending: true });

    if (error) {
      throw new Error(error.message);
    }

    return data || [];
  }

  async findById(id: string): Promise<Department> {
    const { data, error } = await supabase
      .from('departments')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }

    if (!data) {
      throw new Error('Department not found');
    }

    return data;
  }

  async update(id: string, dto: UpdateDepartmentDto): Promise<Department> {
    const updateData: any = {
      updated_at: new Date().toISOString()
    };

    if (dto.name !== undefined) updateData.name = dto.name;
    if (dto.description !== undefined) updateData.description = dto.description;

    const { data, error } = await supabase
      .from('departments')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    if (!data) {
      throw new Error('Department not found');
    }

    return data;
  }

  async delete(id: string): Promise<{ message: string }> {
    const { data: employees } = await supabase
      .from('employees')
      .select('id')
      .eq('department_id', id)
      .eq('is_deleted', false)
      .limit(1);

    if (employees && employees.length > 0) {
      throw new Error('Cannot delete department with active employees');
    }

    const { error } = await supabase
      .from('departments')
      .delete()
      .eq('id', id);

    if (error) {
      throw new Error(error.message);
    }

    return { message: 'Department deleted successfully' };
  }
}
