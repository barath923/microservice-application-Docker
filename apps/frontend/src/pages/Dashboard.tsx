import { useState, useEffect } from 'react';
import { Row, Col, Card } from 'react-bootstrap';
import api from '../services/api';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    activeEmployees: 0,
    inactiveEmployees: 0,
    departments: 0,
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [employeesRes, departmentsRes] = await Promise.all([
        api.get('/employees?size=1000'),
        api.get('/departments'),
      ]);

      if (employeesRes.data.success && departmentsRes.data.success) {
        const employees = employeesRes.data.data.data;
        setStats({
          totalEmployees: employees.length,
          activeEmployees: employees.filter((e: any) => e.status === 'ACTIVE').length,
          inactiveEmployees: employees.filter((e: any) => e.status === 'INACTIVE').length,
          departments: departmentsRes.data.data.length,
        });
      }
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  return (
    <div>
      <h2 className="mb-4">Dashboard</h2>
      <Row>
        <Col md={3}>
          <Card className="mb-3">
            <Card.Body>
              <Card.Title>Total Employees</Card.Title>
              <h2>{stats.totalEmployees}</h2>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="mb-3 border-success">
            <Card.Body>
              <Card.Title>Active Employees</Card.Title>
              <h2 className="text-success">{stats.activeEmployees}</h2>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="mb-3 border-warning">
            <Card.Body>
              <Card.Title>Inactive Employees</Card.Title>
              <h2 className="text-warning">{stats.inactiveEmployees}</h2>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="mb-3 border-primary">
            <Card.Body>
              <Card.Title>Departments</Card.Title>
              <h2 className="text-primary">{stats.departments}</h2>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
