import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Alert } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Departments() {
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState<{ show: boolean; type: 'create' | 'edit' | 'delete'; data?: any }>({
    show: false,
    type: 'create',
  });
  const [formData, setFormData] = useState({ name: '', description: '' });
  const { user } = useAuth();

  const isAdmin = user?.role === 'ADMIN';

  useEffect(() => {
    loadDepartments();
  }, []);

  const loadDepartments = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/departments');
      if (response.data.success) {
        setDepartments(response.data.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to load departments');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (type: 'create' | 'edit' | 'delete', data?: any) => {
    if (type === 'edit' && data) {
      setFormData({ name: data.name, description: data.description });
    } else {
      setFormData({ name: '', description: '' });
    }
    setModal({ show: true, type, data });
  };

  const handleCloseModal = () => {
    setModal({ show: false, type: 'create' });
    setFormData({ name: '', description: '' });
  };

  const handleSubmit = async () => {
    try {
      if (modal.type === 'create') {
        await api.post('/departments', formData);
      } else if (modal.type === 'edit') {
        await api.put(`/departments/${modal.data.id}`, formData);
      } else if (modal.type === 'delete') {
        await api.delete(`/departments/${modal.data.id}`);
      }
      handleCloseModal();
      loadDepartments();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Operation failed');
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Departments</h2>
        {isAdmin && (
          <Button variant="primary" onClick={() => handleOpenModal('create')}>
            Add Department
          </Button>
        )}
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      {loading ? (
        <div>Loading...</div>
      ) : (
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>Name</th>
              <th>Description</th>
              <th>Created At</th>
              {isAdmin && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {departments.map((dept) => (
              <tr key={dept.id}>
                <td>{dept.name}</td>
                <td>{dept.description}</td>
                <td>{new Date(dept.created_at).toLocaleDateString()}</td>
                {isAdmin && (
                  <td>
                    <Button
                      size="sm"
                      variant="outline-primary"
                      className="me-2"
                      onClick={() => handleOpenModal('edit', dept)}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="outline-danger"
                      onClick={() => handleOpenModal('delete', dept)}
                    >
                      Delete
                    </Button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      <Modal show={modal.show} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>
            {modal.type === 'create' && 'Add Department'}
            {modal.type === 'edit' && 'Edit Department'}
            {modal.type === 'delete' && 'Confirm Delete'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {modal.type === 'delete' ? (
            <p>Are you sure you want to delete {modal.data?.name}?</p>
          ) : (
            <Form>
              <Form.Group className="mb-3">
                <Form.Label>Name *</Form.Label>
                <Form.Control
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Description</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </Form.Group>
            </Form>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseModal}>
            Cancel
          </Button>
          <Button
            variant={modal.type === 'delete' ? 'danger' : 'primary'}
            onClick={handleSubmit}
          >
            {modal.type === 'delete' ? 'Delete' : 'Save'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
