const { createClient } = require('@supabase/supabase-js');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function seed() {
  console.log('Starting database seed...');

  try {
    const { data: existingUsers } = await supabase
      .from('users')
      .select('id')
      .limit(1);

    if (existingUsers && existingUsers.length > 0) {
      console.log('Database already seeded. Skipping...');
      return;
    }

    console.log('Creating users...');
    const users = [
      { username: 'admin', password: 'admin123', role: 'ADMIN' },
      { username: 'hr', password: 'hr123', role: 'HR' },
      { username: 'manager', password: 'manager123', role: 'MANAGER' },
    ];

    const createdUsers = [];
    for (const user of users) {
      const passwordHash = await bcrypt.hash(user.password, 10);
      const { data, error } = await supabase
        .from('users')
        .insert({
          username: user.username,
          password_hash: passwordHash,
          role: user.role,
        })
        .select()
        .single();

      if (error) {
        console.error(`Failed to create user ${user.username}:`, error);
      } else {
        createdUsers.push(data);
        console.log(`✓ Created user: ${user.username}`);
      }
    }

    const adminUser = createdUsers.find((u) => u.role === 'ADMIN');
    if (!adminUser) {
      console.error('Admin user not created, cannot continue seeding');
      return;
    }

    console.log('Creating departments...');
    const departments = [
      { name: 'Engineering', description: 'Software development and IT infrastructure' },
      { name: 'Human Resources', description: 'Recruiting, training, and employee relations' },
      { name: 'Sales', description: 'Business development and customer acquisition' },
    ];

    const createdDepartments = [];
    for (const dept of departments) {
      const { data, error } = await supabase
        .from('departments')
        .insert(dept)
        .select()
        .single();

      if (error) {
        console.error(`Failed to create department ${dept.name}:`, error);
      } else {
        createdDepartments.push(data);
        console.log(`✓ Created department: ${dept.name}`);
      }
    }

    console.log('Creating employees...');
    const employees = [
      {
        employee_code: 'EMP001',
        full_name: 'John Smith',
        email: 'john.smith@company.com',
        phone: '+1-555-0101',
        department_id: createdDepartments[0].id,
        title: 'Senior Software Engineer',
        salary: 120000,
        status: 'ACTIVE',
        created_by: adminUser.id,
        updated_by: adminUser.id,
      },
      {
        employee_code: 'EMP002',
        full_name: 'Sarah Johnson',
        email: 'sarah.johnson@company.com',
        phone: '+1-555-0102',
        department_id: createdDepartments[1].id,
        title: 'HR Manager',
        salary: 85000,
        status: 'ACTIVE',
        created_by: adminUser.id,
        updated_by: adminUser.id,
      },
      {
        employee_code: 'EMP003',
        full_name: 'Michael Brown',
        email: 'michael.brown@company.com',
        phone: '+1-555-0103',
        department_id: createdDepartments[2].id,
        title: 'Sales Director',
        salary: 95000,
        status: 'ACTIVE',
        created_by: adminUser.id,
        updated_by: adminUser.id,
      },
      {
        employee_code: 'EMP004',
        full_name: 'Emily Davis',
        email: 'emily.davis@company.com',
        phone: '+1-555-0104',
        department_id: createdDepartments[0].id,
        title: 'Frontend Developer',
        salary: 90000,
        status: 'ACTIVE',
        created_by: adminUser.id,
        updated_by: adminUser.id,
      },
      {
        employee_code: 'EMP005',
        full_name: 'David Wilson',
        email: 'david.wilson@company.com',
        phone: '+1-555-0105',
        department_id: createdDepartments[2].id,
        title: 'Account Executive',
        salary: 75000,
        status: 'INACTIVE',
        created_by: adminUser.id,
        updated_by: adminUser.id,
      },
    ];

    for (const emp of employees) {
      const { data, error } = await supabase
        .from('employees')
        .insert(emp)
        .select()
        .single();

      if (error) {
        console.error(`Failed to create employee ${emp.full_name}:`, error);
      } else {
        console.log(`✓ Created employee: ${emp.full_name}`);
      }
    }

    console.log('\n✅ Database seeding completed successfully!');
    console.log('\nDemo accounts:');
    console.log('  - admin/admin123 (ADMIN)');
    console.log('  - hr/hr123 (HR)');
    console.log('  - manager/manager123 (MANAGER)');
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

seed();
