import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Table, Button, Form, Row, Col, Badge, Alert, Modal } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Employees() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [deleteModal, setDeleteModal] = useState<{ show: boolean; employee: any }>({ show: false, employee: null });
  const { user } = useAuth();
  const navigate = useNavigate();

  const canManage = user?.role === 'ADMIN' || user?.role === 'HR';

  useEffect(() => {
    loadDepartments();
  }, []);

  useEffect(() => {
    loadEmployees();
  }, [search, departmentFilter, statusFilter, page]);

  const loadDepartments = async () => {
    try {
      const response = await api.get('/departments');
      if (response.data.success) {
        setDepartments(response.data.data);
      }
    } catch (err) {
      console.error('Failed to load departments:', err);
    }
  };

  const loadEmployees = async () => {
    setLoading(true);
    setError('');
    try {
      const params: any = { page, size: 10 };
      if (search) params.q = search;
      if (departmentFilter) params.departmentId = departmentFilter;
      if (statusFilter) params.status = statusFilter;

      const response = await api.get('/employees', { params });
      if (response.data.success) {
        setEmployees(response.data.data.data);
        setTotalPages(response.data.data.totalPages);
      }
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to load employees');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusToggle = async (employee: any) => {
    try {
      const newStatus = employee.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
      await api.patch(`/employees/${employee.id}/status`, { status: newStatus });
      loadEmployees();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Failed to update status');
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.employee) return;
    try {
      await api.delete(`/employees/${deleteModal.employee.id}`);
      setDeleteModal({ show: false, employee: null });
      loadEmployees();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Failed to delete employee');
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Employees</h2>
        {canManage && (
          <Button variant="primary" onClick={() => navigate('/employees/new')}>
            Add Employee
          </Button>
        )}
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      <Row className="mb-3">
        <Col md={4}>
          <Form.Control
            type="text"
            placeholder="Search by name, email, or code"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </Col>
        <Col md={3}>
          <Form.Select value={departmentFilter} onChange={(e) => setDepartmentFilter(e.target.value)}>
            <option value="">All Departments</option>
            {departments.map((dept) => (
              <option key={dept.id} value={dept.id}>
                {dept.name}
              </option>
            ))}
          </Form.Select>
        </Col>
        <Col md={3}>
          <Form.Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </Form.Select>
        </Col>
      </Row>

      {loading ? (
        <div>Loading...</div>
      ) : (
        <>
          <Table striped bordered hover responsive>
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Email</th>
                <th>Title</th>
                <th>Department</th>
                <th>Salary</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((employee) => {
                const dept = departments.find((d) => d.id === employee.department_id);
                return (
                  <tr key={employee.id}>
                    <td>{employee.employee_code}</td>
                    <td>{employee.full_name}</td>
                    <td>{employee.email}</td>
                    <td>{employee.title}</td>
                    <td>{dept?.name || 'N/A'}</td>
                    <td>${employee.salary.toLocaleString()}</td>
                    <td>
                      <Badge bg={employee.status === 'ACTIVE' ? 'success' : 'warning'}>
                        {employee.status}
                      </Badge>
                    </td>
                    <td>
                      {canManage && (
                        <>
                          <Button
                            size="sm"
                            variant="outline-primary"
                            className="me-2"
                            onClick={() => navigate(`/employees/edit/${employee.id}`)}
                          >
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant={employee.status === 'ACTIVE' ? 'outline-warning' : 'outline-success'}
                            className="me-2"
                            onClick={() => handleStatusToggle(employee)}
                          >
                            {employee.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline-danger"
                            onClick={() => setDeleteModal({ show: true, employee })}
                          >
                            Delete
                          </Button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>

          <div className="d-flex justify-content-between align-items-center">
            <div>
              Page {page} of {totalPages}
            </div>
            <div>
              <Button
                variant="outline-primary"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                className="me-2"
              >
                Previous
              </Button>
              <Button
                variant="outline-primary"
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}

      <Modal show={deleteModal.show} onHide={() => setDeleteModal({ show: false, employee: null })}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete {deleteModal.employee?.full_name}? This action cannot be undone.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setDeleteModal({ show: false, employee: null })}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            Delete
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
