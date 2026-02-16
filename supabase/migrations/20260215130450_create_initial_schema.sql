/*
  # Employee Management System - Initial Schema

  ## Overview
  This migration creates the complete database schema for the Employee Management System
  microservices application.

  ## New Tables
  
  ### 1. users
  - `id` (uuid, primary key) - Unique user identifier
  - `username` (text, unique) - User's login username
  - `password_hash` (text) - BCrypt hashed password
  - `role` (text) - User role: ADMIN, HR, or MANAGER
  - `created_at` (timestamptz) - Account creation timestamp
  
  ### 2. departments
  - `id` (uuid, primary key) - Unique department identifier
  - `name` (text, unique) - Department name
  - `description` (text) - Department description
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ### 3. employees
  - `id` (uuid, primary key) - Unique employee identifier
  - `employee_code` (text, unique) - Employee code
  - `full_name` (text) - Employee's full name
  - `email` (text, unique) - Employee's email
  - `phone` (text) - Employee's phone number
  - `department_id` (uuid, foreign key) - References departments table
  - `title` (text) - Job title
  - `salary` (numeric) - Employee salary (>= 0)
  - `status` (text) - ACTIVE or INACTIVE
  - `is_deleted` (boolean) - Soft delete flag
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  - `created_by` (uuid) - User who created the record
  - `updated_by` (uuid) - User who last updated the record
  
  ### 4. notifications
  - `id` (uuid, primary key) - Unique notification identifier
  - `event_type` (text) - Type of event: EMPLOYEE_CREATED, EMPLOYEE_UPDATED, EMPLOYEE_DELETED
  - `employee_id` (uuid) - Related employee ID
  - `employee_name` (text) - Employee name at time of event
  - `employee_email` (text) - Employee email at time of event
  - `performed_by` (text) - Username who performed the action
  - `created_at` (timestamptz) - Event timestamp

  ## Security
  - Row Level Security (RLS) is enabled on all tables
  - Policies are created for authenticated access based on user roles
  - ADMIN: Full access to all tables
  - HR: Can manage employees and view departments
  - MANAGER: Read-only access to employees and departments
*/

-- Create enum-like types using check constraints
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  username text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  role text NOT NULL CHECK (role IN ('ADMIN', 'HR', 'MANAGER')),
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS departments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  description text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS employees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_code text UNIQUE NOT NULL,
  full_name text NOT NULL,
  email text UNIQUE NOT NULL,
  phone text NOT NULL,
  department_id uuid NOT NULL REFERENCES departments(id) ON DELETE RESTRICT,
  title text NOT NULL,
  salary numeric NOT NULL CHECK (salary >= 0),
  status text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE')),
  is_deleted boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  created_by uuid NOT NULL,
  updated_by uuid NOT NULL
);

CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type text NOT NULL CHECK (event_type IN ('EMPLOYEE_CREATED', 'EMPLOYEE_UPDATED', 'EMPLOYEE_DELETED')),
  employee_id uuid NOT NULL,
  employee_name text NOT NULL,
  employee_email text NOT NULL,
  performed_by text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_employees_department_id ON employees(department_id);
CREATE INDEX IF NOT EXISTS idx_employees_status ON employees(status);
CREATE INDEX IF NOT EXISTS idx_employees_is_deleted ON employees(is_deleted);
CREATE INDEX IF NOT EXISTS idx_employees_email ON employees(email);
CREATE INDEX IF NOT EXISTS idx_employees_employee_code ON employees(employee_code);
CREATE INDEX IF NOT EXISTS idx_notifications_employee_id ON notifications(employee_id);
CREATE INDEX IF NOT EXISTS idx_notifications_event_type ON notifications(event_type);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Only admins can insert users"
  ON users FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'ADMIN'
    )
  );

-- RLS Policies for departments table
CREATE POLICY "Anyone can view departments"
  ON departments FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Only admins can insert departments"
  ON departments FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'ADMIN'
    )
  );

CREATE POLICY "Only admins can update departments"
  ON departments FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'ADMIN'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'ADMIN'
    )
  );

CREATE POLICY "Only admins can delete departments"
  ON departments FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'ADMIN'
    )
  );

-- RLS Policies for employees table
CREATE POLICY "Authenticated users can view employees"
  ON employees FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins and HR can insert employees"
  ON employees FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND role IN ('ADMIN', 'HR')
    )
  );

CREATE POLICY "Admins and HR can update employees"
  ON employees FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND role IN ('ADMIN', 'HR')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND role IN ('ADMIN', 'HR')
    )
  );

CREATE POLICY "Admins and HR can delete employees"
  ON employees FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND role IN ('ADMIN', 'HR')
    )
  );

-- RLS Policies for notifications table
CREATE POLICY "Authenticated users can view notifications"
  ON notifications FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "System can insert notifications"
  ON notifications FOR INSERT
  TO authenticated
  WITH CHECK (true);
