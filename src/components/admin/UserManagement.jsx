import React, { useState, useEffect } from 'react';
import { Container, Table, Button, Modal, Form, Spinner } from 'react-bootstrap';
import { UserPlus, Trash2, Shield, Mail, Users, Building, AlertCircle, Edit } from 'lucide-react';
import { getUsers, createUser, deleteUser, updateUser } from '../../services/api';
import { useAuth } from '../auth/AuthContext';

const UserManagement = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [editingUserId, setEditingUserId] = useState(null);
  
  const [newUser, setNewUser] = useState({
    name: '',
    uniqueId: '',
    email: '',
    password: '',
    role: 'club',
    department: ''
  });

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await getUsers();
      setUsers(data);
    } catch (err) {
      console.error("Failed to load users:", err);
      setError("Failed to load users. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleOpenAddModal = () => {
    setEditingUserId(null);
    setNewUser({
      name: '', uniqueId: '', email: '', password: '', role: 'club', department: ''
    });
    setError('');
    setShowModal(true);
  };

  const handleOpenEditModal = (u) => {
    setEditingUserId(u.id);
    setNewUser({
      name: u.name || '',
      uniqueId: u.uniqueId || '',
      email: u.email || '',
      password: '', // Leave blank, only updated if entered
      role: u.role || 'club',
      department: u.department || ''
    });
    setError('');
    setShowModal(true);
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      if (editingUserId) {
        await updateUser(editingUserId, newUser);
      } else {
        await createUser(newUser);
      }
      setShowModal(false);
      loadUsers();
    } catch (err) {
      console.error("Failed to save user:", err);
      setError("Failed to save user. Unique ID or Email might already exist.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteUser = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete user ${name}?`)) {
      try {
        await deleteUser(id);
        loadUsers();
      } catch (err) {
        console.error("Failed to delete user:", err);
        alert("Failed to delete user.");
      }
    }
  };

  if (!user || (user.role !== 'admin' && user.role !== 'Admin')) {
    return (
      <Container className="d-flex align-items-center justify-content-center min-vh-100">
        <div className="glass-panel text-center p-5">
          <AlertCircle size={48} className="text-danger mb-3" />
          <h2 className="text-white mb-3">Access Denied</h2>
          <p className="text-secondary mb-0">You must be an administrator to view this page.</p>
        </div>
      </Container>
    );
  }

  return (
    <Container className="py-5 mt-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="text-white fw-bold d-flex align-items-center gap-2">
          <Shield className="text-primary" size={28} />
          User Management
        </h2>
        <Button 
          className="btn-premium"
          onClick={handleOpenAddModal}
        >
          <UserPlus size={18} /> Add User
        </Button>
      </div>

      {error && (
        <div className="alert alert-danger" style={{ background: 'var(--danger-bg)', color: 'var(--danger)', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
          {error}
        </div>
      )}

      <div className="glass-panel p-4">
        {loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" variant="primary" />
            <p className="text-secondary mt-3">Loading users...</p>
          </div>
        ) : (
          <div className="table-responsive">
            <Table hover className="premium-table mb-0 align-middle">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Unique ID</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Department</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center text-secondary py-4">No users found.</td>
                  </tr>
                ) : (
                  users.map((u) => (
                    <tr key={u.id}>
                      <td className="text-white fw-medium">
                        <div className="d-flex align-items-center gap-2">
                          <div className="bg-primary bg-opacity-25 p-2 rounded-circle">
                            <Users size={16} className="text-primary" />
                          </div>
                          {u.name}
                        </div>
                      </td>
                      <td className="text-secondary">{u.uniqueId}</td>
                      <td className="text-secondary">
                        <Mail size={14} className="me-1 d-inline" /> {u.email}
                      </td>
                      <td>
                        <span className={`badge ${u.role === 'admin' || u.role === 'Admin' ? 'bg-danger' : (u.role === 'dean' || u.role === 'Dean' || u.role === 'principal' || u.role === 'Principal') ? 'bg-warning text-dark' : 'bg-primary'}`}>
                          {u.role.toUpperCase()}
                        </span>
                      </td>
                      <td className="text-secondary">
                        <Building size={14} className="me-1 d-inline" /> {u.department || 'N/A'}
                      </td>
                      <td className="text-end">
                        <Button 
                          variant="link" 
                          className="text-primary p-0 ms-3"
                          onClick={() => handleOpenEditModal(u)}
                        >
                          <Edit size={18} />
                        </Button>
                        <Button 
                          variant="link" 
                          className="text-danger p-0 ms-3"
                          onClick={() => handleDeleteUser(u.id, u.name)}
                          disabled={u.uniqueId === user.uniqueId} // Prevent deleting self
                        >
                          <Trash2 size={18} />
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          </div>
        )}
      </div>

      {/* Add/Edit User Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title className="d-flex align-items-center gap-2">
            {editingUserId ? <Edit size={20} className="text-primary" /> : <UserPlus size={20} className="text-primary" />}
            {editingUserId ? 'Edit User' : 'Add New User'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSaveUser}>
            <Form.Group className="mb-3">
              <Form.Label>Full Name</Form.Label>
              <Form.Control 
                type="text" 
                required
                value={newUser.name}
                onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                placeholder="e.g. Jane Doe"
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Unique ID / Username</Form.Label>
              <Form.Control 
                type="text" 
                required
                value={newUser.uniqueId}
                onChange={(e) => setNewUser({...newUser, uniqueId: e.target.value})}
                placeholder="e.g. admin123"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Email Address</Form.Label>
              <Form.Control 
                type="email" 
                required
                value={newUser.email}
                onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                placeholder="e.g. jane@example.com"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>{editingUserId ? 'Password (leave blank to keep current)' : 'Password'}</Form.Label>
              <Form.Control 
                type="password" 
                required={!editingUserId}
                value={newUser.password}
                onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                placeholder="Secure password"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Role</Form.Label>
              <Form.Select 
                value={newUser.role}
                onChange={(e) => setNewUser({...newUser, role: e.target.value})}
              >
                <option value="club">Club Representative</option>
                <option value="hod">HOD</option>
                <option value="tnp">TNP</option>
                <option value="dean">Dean</option>
                <option value="principal">Principal</option>
                <option value="staff">Staff</option>
                <option value="admin">Admin</option>
              </Form.Select>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Department / Club Name</Form.Label>
              <Form.Select 
                value={newUser.department}
                onChange={(e) => setNewUser({...newUser, department: e.target.value})}
              >
                <option value="">-- Select Department/Club --</option>
                <option value="Computer Engineering">Computer Engineering</option>
                <option value="Information Technology">Information Technology</option>
                <option value="Electronics & Telecom">Electronics & Telecom</option>
                <option value="First Year Engineering">First Year Engineering</option>
                <option value="ACM Student Chapter">ACM Student Chapter</option>
                <option value="IEEE Student Branch">IEEE Student Branch</option>
                <option value="CSI Student Chapter">CSI Student Chapter</option>
                <option value="Art Circle">Art Circle</option>
                <option value="Debate Society">Debate Society</option>
                <option value="Training & Placement">Training & Placement</option>
                <option value="Administration">Administration</option>
              </Form.Select>
            </Form.Group>

            <div className="d-flex justify-content-end gap-2 mt-4">
              <Button 
                variant="link" 
                className="btn-outline-premium text-decoration-none"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                variant="link" 
                className="btn-premium text-decoration-none"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Saving...' : (editingUserId ? 'Save Changes' : 'Create User')}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default UserManagement;
