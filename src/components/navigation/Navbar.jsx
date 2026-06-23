import React, { useState } from 'react';
import { Navbar, Nav, Container, Badge, Dropdown, Modal, Form, Button } from 'react-bootstrap';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { CalendarDays as CalIcon, PlusCircle as AddIcon, ClipboardList as RequestIcon, LogOut as LogOutIcon, User as UserIcon, Calendar as BrandIcon, Shield, Key, ChevronDown } from 'lucide-react';
import { updateUser } from '../../services/api';

const NavigationBar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match');
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      return;
    }
    
    try {
      setIsSubmitting(true);
      setPasswordError('');
      // Update the user's password in the database
      await updateUser(user.id, { ...user, password: newPassword });
      setShowPasswordModal(false);
      setNewPassword('');
      setConfirmPassword('');
      alert('Password updated successfully! Please login again with your new password.');
      handleLogout();
    } catch (err) {
      console.error(err);
      setPasswordError('Failed to update password. Please check your connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user) return null;

  const isActive = (path) => location.pathname === path;

  // Custom toggle to keep the original styling
  const CustomToggle = React.forwardRef(({ children, onClick }, ref) => (
    <div
      ref={ref}
      onClick={(e) => {
        e.preventDefault();
        onClick(e);
      }}
      className="d-flex align-items-center gap-2 px-3 py-2 rounded-pill bg-dark bg-opacity-50 border border-secondary border-opacity-25 text-decoration-none"
      style={{ cursor: 'pointer', transition: 'all 0.2s' }}
    >
      {children}
      <ChevronDown size={14} className="text-secondary ms-1" />
    </div>
  ));

  return (
    <>
      <Navbar expand="lg" className="glass-panel mx-3 mt-3 mb-4 py-3 border-0" style={{ backdropFilter: 'blur(20px)' }}>
        <Container fluid className="px-4">
          <Navbar.Brand as={Link} to="/calendar" className="d-flex align-items-center gap-2 text-white brand-text fs-4">
            <div className="d-flex align-items-center justify-content-center bg-primary rounded-circle" style={{ width: '36px', height: '36px' }}>
              <BrandIcon size={20} color="white" />
            </div>
            PICT Calendar
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="basic-navbar-nav" className="border-0 shadow-none" />
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="me-auto ms-4 gap-2">
              <Nav.Link 
                as={Link} 
                to="/calendar" 
                className={`d-flex align-items-center gap-2 px-3 py-2 rounded-3 transition-normal ${isActive('/calendar') ? 'bg-primary bg-opacity-25 text-white fw-semibold' : 'text-secondary hover-text-white'}`}
                style={{ transition: 'all 0.3s' }}
              >
                <CalIcon size={18} className={isActive('/calendar') ? 'text-primary' : ''} /> Calendar
              </Nav.Link>
              <Nav.Link 
                as={Link} 
                to="/book" 
                className={`d-flex align-items-center gap-2 px-3 py-2 rounded-3 transition-normal ${isActive('/book') ? 'bg-primary bg-opacity-25 text-white fw-semibold' : 'text-secondary hover-text-white'}`}
                style={{ transition: 'all 0.3s' }}
              >
                <AddIcon size={18} className={isActive('/book') ? 'text-primary' : ''} /> Book Venue
              </Nav.Link>
              {(user.role === 'Admin' || user.role === 'admin' || user.role === 'Dean' || user.role === 'dean' || user.role === 'Principal' || user.role === 'principal') && (
                <Nav.Link 
                  as={Link} 
                  to="/requests" 
                  className={`d-flex align-items-center gap-2 px-3 py-2 rounded-3 transition-normal ${isActive('/requests') ? 'bg-primary bg-opacity-25 text-white fw-semibold' : 'text-secondary hover-text-white'}`}
                  style={{ transition: 'all 0.3s' }}
                >
                  <RequestIcon size={18} className={isActive('/requests') ? 'text-primary' : ''} /> Pending Requests
                </Nav.Link>
              )}
              {(user.role === 'Admin' || user.role === 'admin') && (
                <Nav.Link 
                  as={Link} 
                  to="/users" 
                  className={`d-flex align-items-center gap-2 px-3 py-2 rounded-3 transition-normal ${isActive('/users') ? 'bg-primary bg-opacity-25 text-white fw-semibold' : 'text-secondary hover-text-white'}`}
                  style={{ transition: 'all 0.3s' }}
                >
                  <Shield size={18} className={isActive('/users') ? 'text-primary' : ''} /> User Management
                </Nav.Link>
              )}
            </Nav>
            
            <Nav className="align-items-center gap-3">
              <Dropdown align="end">
                <Dropdown.Toggle as={CustomToggle} id="dropdown-user">
                  <UserIcon size={16} className="text-primary" />
                  <span className="text-white fw-medium" style={{ fontSize: '0.9rem' }}>
                    {user.uniqueId}
                  </span>
                  <Badge bg="primary" className="ms-1 px-2 rounded-pill fw-normal">
                    {user.role}
                  </Badge>
                </Dropdown.Toggle>

                <Dropdown.Menu className="glass-panel mt-2" style={{ minWidth: '220px' }}>
                  <div className="px-3 py-2 border-bottom border-secondary border-opacity-25 mb-2">
                    <p className="mb-0 text-white fw-bold">{user.name}</p>
                    <small className="text-secondary">{user.email}</small>
                  </div>
                  <Dropdown.Item 
                    className="text-white d-flex align-items-center gap-2 py-2"
                    onClick={() => setShowPasswordModal(true)}
                    style={{ background: 'transparent' }}
                  >
                    <Key size={16} className="text-primary" /> Change Password
                  </Dropdown.Item>
                  <Dropdown.Divider className="border-secondary border-opacity-25" />
                  <Dropdown.Item 
                    className="text-danger d-flex align-items-center gap-2 py-2"
                    onClick={handleLogout}
                    style={{ background: 'transparent' }}
                  >
                    <LogOutIcon size={16} /> Logout
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
              <button 
                className="btn-outline-premium rounded-circle p-2 border-0 bg-danger bg-opacity-10 text-danger hover-bg-danger" 
                onClick={handleLogout}
                title="Logout"
                style={{ width: '40px', height: '40px', transition: 'all 0.2s' }}
              >
                <LogOutIcon size={18} />
              </button>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      {/* Change Password Modal */}
      <Modal show={showPasswordModal} onHide={() => setShowPasswordModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title className="d-flex align-items-center gap-2">
            <Key size={20} className="text-primary" />
            Change Password
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleChangePassword}>
            {passwordError && (
              <div className="alert alert-danger" style={{ background: 'var(--danger-bg)', color: 'var(--danger)', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
                {passwordError}
              </div>
            )}
            <Form.Group className="mb-3">
              <Form.Label>New Password</Form.Label>
              <Form.Control 
                type="password" 
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
              />
            </Form.Group>
            
            <Form.Group className="mb-4">
              <Form.Label>Confirm New Password</Form.Label>
              <Form.Control 
                type="password" 
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
              />
            </Form.Group>

            <div className="d-flex justify-content-end gap-2">
              <Button 
                variant="link" 
                className="btn-outline-premium text-decoration-none"
                onClick={() => setShowPasswordModal(false)}
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                variant="link" 
                className="btn-premium text-decoration-none"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Updating...' : 'Update Password'}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default NavigationBar;