import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Alert, Container, Row, Col } from 'react-bootstrap';
import { useAuth } from './AuthContext';
import { Lock, User, LogIn, CalendarDays } from 'lucide-react';
import pictLogo from '../../assets/images/pict-logo.png';

const LoginPage = () => {
  const [credentials, setCredentials] = useState({
    role: '',
    uniqueId: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setCredentials({ ...credentials, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await login(credentials.uniqueId, credentials.password, credentials.role);
      if (result.success) {
        navigate('/calendar');
      } else {
        setError(result.error || 'Login failed. Please verify all credentials match exactly.');
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container fluid className="min-vh-100 d-flex align-items-center px-4 px-lg-5">
      <Row className="w-100 m-0 align-items-center">
        
        {/* PICT Branding Left Side */}
        <Col lg={7} className="d-none d-lg-flex flex-column justify-content-center h-100 m-0 p-0">
          <div className="d-flex flex-column justify-content-center align-items-center h-100 w-100 p-5 text-center">
            
            {/* Description Text Above Logo */}
            <h4 className="text-white fw-medium mb-5 px-4" style={{ lineHeight: '1.5', maxWidth: '90%', fontSize: '1.4rem', opacity: '0.9' }}>
              The centralized platform for scheduling and booking institutional venues at PICT.
            </h4>

            {/* Logo cropped natively to a circle */}
            <div className="mb-4">
              <img 
                src={pictLogo} 
                alt="PICT Logo" 
                className="rounded-circle shadow-lg" 
                style={{ width: '150px', height: '150px', objectFit: 'cover', border: '3px solid rgba(255,255,255,0.2)' }} 
              />
            </div>
            
            {/* Text Content */}
            <h5 className="mb-2" style={{ color: '#ff6b6b', fontWeight: '600', fontSize: '1.2rem', letterSpacing: '0.5px' }}>
              Society for Computer Technology and Research's
            </h5>
            <h1 className="mb-3 text-white" style={{ fontWeight: '900', fontSize: '3rem', letterSpacing: '1px', lineHeight: '1.2', textShadow: '0 4px 15px rgba(0,0,0,0.3)' }}>
              PUNE INSTITUTE OF <br /> COMPUTER TECHNOLOGY
            </h1>
            <h6 className="mb-4" style={{ color: '#ff6b6b', fontWeight: '500', fontSize: '1.1rem', opacity: '0.9' }}>
              (An Autonomous Institute affiliated to Savitribai Phule Pune University)
            </h6>
            
            <div className="d-inline-block px-4 py-2 rounded-pill bg-dark bg-opacity-50 border border-secondary border-opacity-25 mt-2">
              <p className="mb-0" style={{ color: '#ff8787', fontWeight: '500', fontSize: '0.95rem', letterSpacing: '0.5px' }}>
                AICTE APPROVED <span className="text-secondary mx-2 opacity-50">|</span> 
                ISO 9001:2015 <span className="text-secondary mx-2 opacity-50">|</span> 
                NAAC A+ Grade <span className="text-secondary mx-2 opacity-50">|</span> 
                NBA [All Eligible UG Programs]
              </p>
            </div>
          </div>
        </Col>

        {/* Login Form Right Side */}
        <Col xs={12} lg={5} className="d-flex align-items-center justify-content-center py-5">
          <div className="glass-panel p-5 text-center position-relative overflow-hidden w-100 mx-3" style={{ maxWidth: '450px', zIndex: 1 }}>
            
            {/* Background glowing orbs */}
            <div className="position-absolute bg-primary rounded-circle blur-3xl opacity-25" style={{ width: '150px', height: '150px', top: '-50px', left: '-50px', filter: 'blur(40px)', zIndex: -1 }}></div>
            <div className="position-absolute rounded-circle blur-3xl opacity-25" style={{ background: 'var(--accent-secondary)', width: '150px', height: '150px', bottom: '-50px', right: '-50px', filter: 'blur(40px)', zIndex: -1 }}></div>

            <div className="mb-4">
              <div className="d-inline-flex p-3 rounded-circle bg-primary bg-opacity-10 mb-3 border border-primary border-opacity-25 shadow-lg">
                <CalendarDays size={36} className="text-primary" />
              </div>
              <h2 className="text-white fw-bold mb-1">Welcome Back</h2>
              <p className="text-secondary">Please sign in to continue to PICT Calendar</p>
            </div>

            {error && (
              <Alert variant="danger" className="bg-danger bg-opacity-10 border-danger border-opacity-25 text-danger rounded-3 py-2 text-start fs-6">
                {error}
              </Alert>
            )}

            <Form onSubmit={handleSubmit} className="text-start mt-4">
              <Form.Group className="mb-3">
                <Form.Label className="text-secondary fw-semibold mb-2 fs-6">Role</Form.Label>
                <div className="position-relative">
                  <User size={18} className="position-absolute text-secondary" style={{ left: '14px', top: '14px' }} />
                  <Form.Select 
                    name="role" 
                    value={credentials.role} 
                    onChange={handleChange} 
                    required
                    className="ps-5 py-2 fs-6"
                  >
                    <option value="">Select Role</option>
                    <option value="admin">Admin</option>
                    <option value="principal">Principal</option>
                    <option value="dean">Dean</option>
                    <option value="hod">HOD</option>
                    <option value="tnp">TNP</option>
                    <option value="staff">Staff</option>
                    <option value="club">Club Representative</option>
                    <option value="student">Student</option>
                  </Form.Select>
                </div>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label className="text-secondary fw-semibold mb-2 fs-6">Unique ID</Form.Label>
                <div className="position-relative">
                  <User size={18} className="position-absolute text-secondary" style={{ left: '14px', top: '14px' }} />
                  <Form.Control 
                    type="text" 
                    name="uniqueId" 
                    value={credentials.uniqueId} 
                    onChange={handleChange} 
                    placeholder="Enter your unique ID" 
                    required 
                    className="ps-5 py-2 fs-6"
                  />
                </div>
              </Form.Group>

              <Form.Group className="mb-4">
                <Form.Label className="text-secondary fw-semibold mb-2 fs-6">Password</Form.Label>
                <div className="position-relative">
                  <Lock size={18} className="position-absolute text-secondary" style={{ left: '14px', top: '14px' }} />
                  <Form.Control 
                    type="password" 
                    name="password" 
                    value={credentials.password} 
                    onChange={handleChange} 
                    placeholder="Enter your password" 
                    required 
                    className="ps-5 py-2 fs-6"
                  />
                </div>
              </Form.Group>

              <button 
                type="submit" 
                className="btn-premium w-100 py-2 fs-6 fw-bold mt-2" 
                disabled={loading}
              >
                {loading ? 'Authenticating...' : (
                  <>
                    Sign In <LogIn size={18} />
                  </>
                )}
              </button>
            </Form>
          </div>
        </Col>
      </Row>
    </Container>
  );
};

export default LoginPage;