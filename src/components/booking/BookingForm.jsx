import React, { useState, useEffect } from 'react';
import { Form, Button, Card, Badge, Alert, Spinner } from 'react-bootstrap';
import { Calendar as CalendarIcon, Clock, MapPin, Users, FileText, Phone } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { fetchVenues, createEvent } from '../../services/api';

const BookingForm = ({ onBookingComplete }) => {
  // const auth = useAuth(); // kept hook commented out if needed later
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    club: '',
    reason: '',
    phone: '',
    venueId: '',
    date: '',
    startTime: '',
    endTime: ''
  });

  useEffect(() => {
    const loadVenues = async () => {
      try {
        const data = await fetchVenues();
        setVenues(data);
      } catch (err) {
        console.error("Failed to fetch venues", err);
        setError("Could not load venues. Please make sure the backend is running.");
      } finally {
        setLoading(false);
      }
    };
    loadVenues();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      // Convert date and time to ISO strings
      const startDateTime = new Date(`${formData.date}T${formData.startTime}`).toISOString();
      const endDateTime = new Date(`${formData.date}T${formData.endTime}`).toISOString();

      const eventPayload = {
        title: formData.title,
        club: formData.club,
        reason: formData.reason,
        venueId: parseInt(formData.venueId),
        startTime: startDateTime,
        endTime: endDateTime,
        status: 'Pending'
      };

      await createEvent(eventPayload);
      
      setSuccess('Booking request submitted successfully! Awaiting approval.');
      setFormData({
        title: '', club: '', reason: '', phone: '', venueId: '', date: '', startTime: '', endTime: ''
      });
      
      if (onBookingComplete) {
        onBookingComplete();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit booking request.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="text-center p-4"><Spinner animation="border" variant="light" /></div>;

  return (
    <Card className="glass-panel border-0 text-white shadow-lg">
      <Card.Header className="bg-transparent border-bottom border-secondary pt-4 pb-3">
        <div className="d-flex justify-content-between align-items-center">
          <h4 className="mb-0 fw-bold d-flex align-items-center">
            <CalendarIcon className="me-2 text-primary" size={24} />
            Book a Venue
          </h4>
          <Badge bg="warning" text="dark" className="px-3 py-2 rounded-pill">
            Pending Approval
          </Badge>
        </div>
      </Card.Header>
      
      <Card.Body className="p-4">
        {error && <Alert variant="danger" className="border-0">{error}</Alert>}
        {success && <Alert variant="success" className="border-0">{success}</Alert>}

        <Form onSubmit={handleSubmit}>
          <div className="row g-4">
            <div className="col-md-6">
              <Form.Group>
                <Form.Label className="text-secondary fw-semibold mb-2">Event Title</Form.Label>
                <div className="position-relative">
                  <FileText size={16} className="position-absolute text-secondary" style={{ left: '12px', top: '12px' }} />
                  <Form.Control 
                    type="text" 
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g., Annual Tech Symposium" 
                    className="bg-dark text-white border-secondary ps-5 py-2"
                    required
                  />
                </div>
              </Form.Group>
            </div>

            <div className="col-md-6">
              <Form.Group>
                <Form.Label className="text-secondary fw-semibold mb-2">Club/Department</Form.Label>
                <div className="position-relative">
                  <Users size={16} className="position-absolute text-secondary" style={{ left: '12px', top: '12px' }} />
                  <Form.Control 
                    type="text" 
                    name="club"
                    value={formData.club}
                    onChange={handleChange}
                    placeholder="e.g., ACM Student Chapter" 
                    className="bg-dark text-white border-secondary ps-5 py-2"
                    required
                  />
                </div>
              </Form.Group>
            </div>

            <div className="col-md-6">
              <Form.Group>
                <Form.Label className="text-secondary fw-semibold mb-2">Phone Number</Form.Label>
                <div className="position-relative">
                  <Phone size={16} className="position-absolute text-secondary" style={{ left: '12px', top: '12px' }} />
                  <Form.Control 
                    type="text" 
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Your contact number" 
                    className="bg-dark text-white border-secondary ps-5 py-2"
                    required
                  />
                </div>
              </Form.Group>
            </div>

            <div className="col-md-6">
              <Form.Group>
                <Form.Label className="text-secondary fw-semibold mb-2">Select Room / Venue</Form.Label>
                <div className="position-relative">
                  <MapPin size={16} className="position-absolute text-secondary" style={{ left: '12px', top: '12px' }} />
                  <Form.Select 
                    name="venueId"
                    value={formData.venueId}
                    onChange={handleChange}
                    className="bg-dark text-white border-secondary ps-5 py-2"
                    required
                  >
                    <option value="">-- Choose a Venue --</option>
                    {venues.map(v => (
                      <option key={v.id} value={v.id}>{v.displayName} (Cap: {v.capacity})</option>
                    ))}
                  </Form.Select>
                </div>
              </Form.Group>
            </div>

            <div className="col-md-4">
              <Form.Group>
                <Form.Label className="text-secondary fw-semibold mb-2">Date</Form.Label>
                <Form.Control 
                  type="date" 
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  className="bg-dark text-white border-secondary py-2"
                  required
                />
              </Form.Group>
            </div>

            <div className="col-md-4">
              <Form.Group>
                <Form.Label className="text-secondary fw-semibold mb-2">Start Time</Form.Label>
                <div className="position-relative">
                  <Clock size={16} className="position-absolute text-secondary" style={{ left: '12px', top: '12px' }} />
                  <Form.Control 
                    type="time" 
                    name="startTime"
                    value={formData.startTime}
                    onChange={handleChange}
                    className="bg-dark text-white border-secondary ps-5 py-2"
                    required
                  />
                </div>
              </Form.Group>
            </div>

            <div className="col-md-4">
              <Form.Group>
                <Form.Label className="text-secondary fw-semibold mb-2">End Time</Form.Label>
                <div className="position-relative">
                  <Clock size={16} className="position-absolute text-secondary" style={{ left: '12px', top: '12px' }} />
                  <Form.Control 
                    type="time" 
                    name="endTime"
                    value={formData.endTime}
                    onChange={handleChange}
                    className="bg-dark text-white border-secondary ps-5 py-2"
                    required
                  />
                </div>
              </Form.Group>
            </div>

            <div className="col-12">
              <Form.Group>
                <Form.Label className="text-secondary fw-semibold mb-2">Reason for Booking</Form.Label>
                <Form.Control 
                  as="textarea" 
                  rows={3}
                  name="reason"
                  value={formData.reason}
                  onChange={handleChange}
                  placeholder="Provide a brief description of the event..."
                  className="bg-dark text-white border-secondary py-2"
                  required
                />
              </Form.Group>
            </div>
          </div>

          <div className="d-flex justify-content-end mt-4 pt-4 border-top" style={{ borderColor: 'var(--panel-border)' }}>
            <button type="button" className="btn-outline-premium me-3" onClick={() => window.history.back()}>
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn-premium"
              disabled={submitting}
            >
              {submitting ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </Form>
      </Card.Body>
    </Card>
  );
};

export default BookingForm;