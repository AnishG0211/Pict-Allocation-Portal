import React, { useState, useEffect } from "react";
import { Calendar as BigCalendar, momentLocalizer, Views } from "react-big-calendar";
import moment from "moment";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { Modal, Button, Form, Navbar, Container, Row, Col } from "react-bootstrap";
import { LogOut, Check, Edit, X, Clock, CheckCircle } from "lucide-react"; // Icons
import logo from './assets/images/logo.png';
import { fetchEvents, fetchVenues } from './services/api';

const localizer = momentLocalizer(moment);

// Predefined rooms for the dropdown
const AVAILABLE_ROOMS = [
  "Room 101 - Conference Hall",
  "Room 202 - Seminar Hall",
  "Room 303 - Computer Lab",
  "Room 404 - Auditorium",
  "Room 505 - Project Room"
];

// Removed redundant Header component because Navbar.jsx handles it globally

// YearlyCalendar Component
const YearlyCalendar = ({ date, events, localizer, onDrillDown }) => {
  const months = moment.months();
  const year = moment(date).year();

  return (
    <div style={{ 
      display: "grid", 
      gridTemplateColumns: "repeat(3, 1fr)", 
      gap: "20px", 
      padding: "20px" 
    }}>
      {months.map((month, monthIndex) => {
        const startOfMonth = moment(date).month(monthIndex).startOf("month");
        const daysInMonth = startOfMonth.daysInMonth();
        const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);
        const monthEvents = events.filter(event => moment(event.start).year() === year && moment(event.start).month() === monthIndex);

        return (
          <div 
            key={month} 
            className="glass-panel"
            style={{ 
              padding: "15px", 
              textAlign: "center" 
            }}
          >
            <h3>{month}</h3>
            <div style={{ 
              display: "grid", 
              gridTemplateColumns: "repeat(7, 1fr)", 
              gap: "5px" 
            }}>
              {daysArray.map(day => {
                const eventsForDay = monthEvents.filter(event => moment(event.start).date() === day);
                const hasEvents = eventsForDay.length > 0;
                
                // Determine background color based on event status
                const hasPending = eventsForDay.some(event => event.status === "Pending");
                const eventStatus = hasEvents 
                  ? (hasPending ? "rgba(245, 158, 11, 0.3)" : "rgba(16, 185, 129, 0.3)") 
                  : "rgba(255, 255, 255, 0.05)";

                const tooltipContent = hasEvents 
                  ? eventsForDay.map(event => 
                      `${event.title} (${event.club}) - ${event.status}`
                    ).join('\n')
                  : "Click to view day";

                return (
                  <div 
                    key={day} 
                    style={{ 
                      padding: "5px", 
                      backgroundColor: eventStatus, 
                      borderRadius: "5px", 
                      cursor: "pointer", 
                      position: "relative",
                      border: hasEvents ? "1px solid rgba(255,255,255,0.2)" : "1px solid transparent",
                      transition: "all 0.2s ease-in-out",
                      ':hover': {
                        transform: "scale(1.1)",
                        boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
                      }
                    }}
                    onClick={() => {
                      const selectedDate = moment(date).month(monthIndex).date(day).toDate();
                      if (onDrillDown) onDrillDown(selectedDate, 'day');
                    }}
                    title={tooltipContent}
                  >
                    <span style={{ 
                      position: "relative",
                      fontWeight: hasEvents ? "bold" : "normal"
                    }}>
                      {day}
                    </span>
                    {hasEvents && (
                      <div style={{
                        fontSize: "8px",
                        marginTop: "2px"
                      }}>
                        {eventsForDay.length} event{eventsForDay.length > 1 ? 's' : ''}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

YearlyCalendar.title = (date, { localizer }) => {
  return localizer.format(date, 'YYYY');
};

YearlyCalendar.navigate = (date, action) => {
  switch (action) {
    case 'PREV':
      return moment(date).subtract(1, 'year').toDate();
    case 'NEXT':
      return moment(date).add(1, 'year').toDate();
    default:
      return date;
  }
};

// Sidebar Component

const Sidebar = ({ events, approveEvent, modifyEvent, cancelEvent }) => {
  const formatEventTime = (start, end) => {
    return `${moment(start).format('HH:mm')} - ${moment(end).format('HH:mm')}`;
  };

  return (
    <div className="glass-panel" style={{ 
      width: "320px", 
      padding: "24px", 
      borderRight: "1px solid var(--panel-border)", 
      height: "calc(100vh - 100px)", 
      overflowY: "auto",
      margin: "0 20px 20px 20px",
      borderRadius: "20px"
    }}>
      {/* Pending Requests Section */}
      <div style={{ marginBottom: "30px" }}>
        <h4 className="d-flex align-items-center gap-2" style={{ 
          fontSize: "16px", 
          fontWeight: "600", 
          color: "var(--text-primary)", 
          marginBottom: "15px", 
          paddingBottom: "10px",
          borderBottom: "1px solid rgba(255,255,255,0.1)"
        }}>
          <Clock size={18} className="text-warning" /> Pending Requests
        </h4>
        {events.filter(event => event.status === "Pending").length === 0 && (
          <div style={{ color: "var(--text-muted)", fontSize: "14px", fontStyle: "italic", textAlign: "center", padding: "20px 0" }}>
            No pending requests
          </div>
        )}
        {events.filter(event => event.status === "Pending").map((event, index) => (
          <div 
            key={index} 
            style={{ 
              padding: "16px", 
              marginBottom: "12px", 
              backgroundColor: "rgba(0,0,0,0.3)", 
              borderRadius: "12px", 
              borderLeft: "4px solid var(--warning)",
              transition: "var(--transition-fast)"
            }}
            className="hover-lift"
          >
            <div style={{ fontWeight: "600", color: "var(--text-primary)", fontSize: "15px" }}>
              {event.title}
            </div>
            <div style={{ fontSize: "12px", color: "var(--accent-primary)", marginBottom: "8px", fontWeight: "500" }}>
              {event.club}
            </div>
            <div style={{ fontSize: "13px", color: "var(--text-secondary)", marginTop: "5px", lineHeight: "1.5" }}>
              <Clock size={12} className="me-1 d-inline"/> {formatEventTime(event.start, event.end)}<br />
              <div className="mt-1">{moment(event.start).format('MMM DD, YYYY')}</div>
              <div className="mt-1 text-white opacity-75">{event.room}</div>
            </div>
            <div className="d-flex gap-2 mt-3">
              <button 
                className="btn btn-sm d-flex align-items-center justify-content-center flex-grow-1"
                style={{ background: 'var(--success-bg)', color: 'var(--success)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '6px' }}
                onClick={() => approveEvent(event)}
              >
                <Check size={14} />
              </button>
              <button 
                className="btn btn-sm d-flex align-items-center justify-content-center flex-grow-1"
                style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '6px' }}
                onClick={() => modifyEvent(event)}
              >
                <Edit size={14} />
              </button>
              <button 
                className="btn btn-sm d-flex align-items-center justify-content-center flex-grow-1"
                style={{ background: 'var(--danger-bg)', color: 'var(--danger)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '6px' }}
                onClick={() => cancelEvent(event)}
              >
                <X size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Approved Requests Section */}
      <div>
        <h4 className="d-flex align-items-center gap-2" style={{ 
          fontSize: "16px", 
          fontWeight: "600", 
          color: "var(--text-primary)", 
          marginBottom: "15px", 
          paddingBottom: "10px",
          borderBottom: "1px solid rgba(255,255,255,0.1)"
        }}>
          <CheckCircle size={18} className="text-success" /> Approved Requests
        </h4>
        {events.filter(event => event.status === "Approved").length === 0 && (
          <div style={{ color: "var(--text-muted)", fontSize: "14px", fontStyle: "italic", textAlign: "center", padding: "20px 0" }}>
            No approved requests
          </div>
        )}
        {events.filter(event => event.status === "Approved").map((event, index) => (
          <div 
            key={index} 
            style={{ 
              padding: "16px", 
              marginBottom: "12px", 
              backgroundColor: "rgba(0,0,0,0.3)", 
              borderRadius: "12px", 
              borderLeft: "4px solid var(--success)",
              transition: "var(--transition-fast)"
            }}
          >
            <div style={{ fontWeight: "600", color: "var(--text-primary)", fontSize: "15px" }}>
              {event.title}
            </div>
            <div style={{ fontSize: "12px", color: "var(--accent-primary)", marginBottom: "8px", fontWeight: "500" }}>
              {event.club}
            </div>
            <div style={{ fontSize: "13px", color: "var(--text-secondary)", marginTop: "5px", lineHeight: "1.5" }}>
              <Clock size={12} className="me-1 d-inline"/> {formatEventTime(event.start, event.end)}<br />
              <div className="mt-1 text-white opacity-75">{event.room}</div>
            </div>
            <div className="d-flex gap-2 mt-3">
              <button 
                className="btn btn-sm d-flex align-items-center justify-content-center flex-grow-1"
                style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '6px' }}
                onClick={() => modifyEvent(event)}
              >
                <Edit size={14} />
              </button>
              <button 
                className="btn btn-sm d-flex align-items-center justify-content-center flex-grow-1"
                style={{ background: 'var(--danger-bg)', color: 'var(--danger)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '6px' }}
                onClick={() => cancelEvent(event)}
              >
                <X size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// EventComponent with improved styling to show more information in limited space
const EventComponent = ({ event }) => (
  <div style={{ 
    fontSize: "12px", 
    lineHeight: "1.2",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    padding: "2px 4px"
  }}>
    <strong>{event.title}</strong> ({event.club})
  </div>
);

// Month Event Component - Custom rendering for events in month view
const MonthEventComponent = ({ event }) => (
  <div style={{ 
    fontSize: "10px", 
    lineHeight: "1.1",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    padding: "1px 2px"
  }}>
    {event.title}
  </div>
);

// Main Calendar Component
const MyCalendar = () => {
  const [events, setEvents] = useState([]);
  const [venues, setVenues] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [eventsData, venuesData] = await Promise.all([
          fetchEvents(),
          fetchVenues()
        ]);
        setVenues(venuesData);
        
        const mappedEvents = eventsData.map(e => {
          const venue = venuesData.find(v => v.id === e.venueId);
          return {
            id: e.id,
            title: e.title,
            club: e.club || 'N/A',
            reason: e.reason || '',
            room: venue ? venue.displayName : 'Unknown Room',
            start: new Date(e.startTime),
            end: new Date(e.endTime),
            status: e.status || 'Pending'
          };
        });
        
        setEvents(mappedEvents);
      } catch (err) {
        console.error("Failed to load calendar data:", err);
      }
    };
    loadData();
  }, []);

  const [currentView, setCurrentView] = useState(Views.DAY);
  const [showModal, setShowModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [newEvent, setNewEvent] = useState({
    title: "",
    club: "",
    reason: "",
    room: AVAILABLE_ROOMS[0], // Default to first room
    start: null,
    end: null,
    startHour: "09",
    startMinute: "00",
    endHour: "10",
    endMinute: "00"
  });

  const hours = Array.from({ length: 24 }, (_, i) => 
    i.toString().padStart(2, '0')
  );
  
  const minutes = Array.from({ length: 60 }, (_, i) => 
    i.toString().padStart(2, '0')
  );

  const handleSignOut = () => {
    if (window.confirm('Are you sure you want to sign out?')) {
      window.location.href = '/login';
      alert('Redirecting to login page...');
    }
  };

  // Updated handleSelectSlot to handle time range selection
  const handleSelectSlot = ({ start, end }) => {
    // Use actual start and end times from the selection
    const startMoment = moment(start);
    const endMoment = moment(end);
    
    setNewEvent({
      ...newEvent,
      start: startMoment.toDate(),
      end: endMoment.toDate(),
      startHour: startMoment.format('HH'),
      startMinute: startMoment.format('mm'),
      endHour: endMoment.format('HH'),
      endMinute: endMoment.format('mm'),
      room: AVAILABLE_ROOMS[0] // Default to first room when creating new event
    });
    setShowModal(true);
  };

  const handleBookSlot = () => {
    if (newEvent.title && newEvent.club && newEvent.reason && newEvent.room) {
      const startDateTime = moment(newEvent.start)
        .hour(parseInt(newEvent.startHour, 10))
        .minute(parseInt(newEvent.startMinute, 10))
        .second(0)
        .toDate();
      
      const endDateTime = moment(newEvent.start)
        .hour(parseInt(newEvent.endHour, 10))
        .minute(parseInt(newEvent.endMinute, 10))
        .second(0)
        .toDate();

      if (moment(endDateTime).isSameOrBefore(startDateTime)) {
        alert("End time must be after start time!");
        return;
      }

      // Check for room availability
      const isRoomAvailable = checkRoomAvailability(newEvent.room, startDateTime, endDateTime, newEvent.id);
      if (!isRoomAvailable) {
        alert(`${newEvent.room} is already booked during this time slot. Please select another room or time.`);
        return;
      }

      const venue = venues.find(v => v.displayName === newEvent.room) || venues[0];
      const eventPayload = {
        title: newEvent.title,
        club: newEvent.club,
        reason: newEvent.reason,
        venueId: venue ? venue.id : 1,
        startTime: startDateTime.toISOString(),
        endTime: endDateTime.toISOString(),
        status: newEvent.status || "Pending"
      };

      // Call API to save to DB (we won't wait for it to visually update immediately for snappiness, or we could)
      import('./services/api').then(({ createEvent }) => {
        createEvent(eventPayload).then(savedEvent => {
          const eventToAdd = {
            ...newEvent,
            id: savedEvent.id,
            start: startDateTime,
            end: endDateTime,
            status: savedEvent.status
          };
          if (newEvent.id) {
            setEvents(events.map(e => e.id === eventToAdd.id ? eventToAdd : e));
          } else {
            setEvents([...events, eventToAdd]);
          }
        }).catch(err => {
          console.error("Failed to save event to database:", err);
          alert("Failed to save event. Please check connection.");
        });
      });

      setShowModal(false);
      setNewEvent({
        title: "",
        club: "",
        reason: "",
        room: AVAILABLE_ROOMS[0],
        start: null,
        end: null,
        startHour: "09",
        startMinute: "00",
        endHour: "10",
        endMinute: "00"
      });
    } else {
      alert("Please fill in all details!");
    }
  };

  // Check if a room is available for booking
  const checkRoomAvailability = (room, start, end, currentEventId = null) => {
    return !events.some(event => 
      event.room === room && 
      event.id !== currentEventId &&
      ((moment(start).isBetween(event.start, event.end, null, '[)') || 
        moment(end).isBetween(event.start, event.end, null, '(]') ||
        (moment(start).isSameOrBefore(event.start) && moment(end).isSameOrAfter(event.end)))
    ));
  };

  const handleApproveEvent = (event) => {
    setEvents(events.map(e => 
      e.id === event.id ? { ...e, status: "Approved" } : e
    ));
  };

  const handleModifyEvent = (event) => {
    setNewEvent({
      ...event,
      startHour: moment(event.start).format('HH'),
      startMinute: moment(event.start).format('mm'),
      endHour: moment(event.end).format('HH'),
      endMinute: moment(event.end).format('mm')
    });
    setShowModal(true);
  };

  const handleCancelEvent = (event) => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      setEvents(events.filter(e => e.id !== event.id));
    }
  };

  const handleSelectDay = (date) => {
    setSelectedDate(date);
    setCurrentView(Views.DAY);
  };

  const eventStyleGetter = (event) => {
    const style = {
      backgroundColor: event.status === "Pending" ? "#ffc107" : "#28a745",
      borderRadius: "3px",
      opacity: 0.8,
      color: event.status === "Pending" ? "black" : "white",
      border: "0px",
      display: "block"
    };
    return { style };
  };

  // Get room availabilities for the selected date
  const getRoomAvailabilities = () => {
    const selectedDateStart = moment(selectedDate).startOf('day');
    const selectedDateEnd = moment(selectedDate).endOf('day');
    
    return AVAILABLE_ROOMS.map(room => {
      const roomEvents = events.filter(event => 
        event.room === room &&
        moment(event.start).isBetween(selectedDateStart, selectedDateEnd, null, '[]')
      );
      
      return {
        room,
        events: roomEvents,
        available: roomEvents.length === 0
      };
    });
  };

  // Custom tooltip accessor for month view events
  const tooltipAccessor = (event) => {
    return `${event.title} (${event.club})
Time: ${moment(event.start).format('HH:mm')} - ${moment(event.end).format('HH:mm')}
Room: ${event.room}
Status: ${event.status}`;
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
      
      <div style={{ display: "flex", flex: 1 }}>
        <Sidebar 
          events={events} 
          approveEvent={handleApproveEvent} 
          modifyEvent={handleModifyEvent} 
          cancelEvent={handleCancelEvent} 
        />
        
        <div style={{ flex: 1, padding: "20px" }}>
          <BigCalendar
            localizer={localizer}
            events={events}
            startAccessor="start"
            endAccessor="end"
            selectable
            onSelectSlot={handleSelectSlot}
            views={{ day: true, week: true, month: true, year: YearlyCalendar }}
            view={currentView}
            onView={view => setCurrentView(view)}
            date={selectedDate}
            onNavigate={date => setSelectedDate(date)}
              eventPropGetter={eventStyleGetter}
              min={moment().hours(0).minutes(0).seconds(0).toDate()}
              max={moment().hours(23).minutes(59).seconds(59).toDate()}
              step={60}
              timeslots={1}
              messages={{
                year: 'Year'
              }}
              formats={{
                timeGutterFormat: 'HH:00',
                eventTimeRangeFormat: () => '' // Removes duplicate time display
              }}
              components={{
                event: EventComponent,
                month: {
                  event: MonthEventComponent
                }
              }}
              tooltipAccessor={tooltipAccessor}
              popup={true}
              onSelectEvent={event => {
                setSelectedDate(event.start);
                setCurrentView(Views.DAY);
              }}
              // Key configurations to show multiple events in month view
              showMultiDayTimes={true}
              length={60}
            />
          )}
        </div>
      </div>

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>{newEvent.id ? 'Modify Booking' : 'New Booking'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Title</Form.Label>
              <Form.Control 
                type="text" 
                value={newEvent.title} 
                onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })} 
                placeholder="Enter event title"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Club Name</Form.Label>
              <Form.Control 
                type="text" 
                value={newEvent.club} 
                onChange={(e) => setNewEvent({ ...newEvent, club: e.target.value })} 
                placeholder="Enter club name"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Date</Form.Label>
              <Form.Control 
                type="date" 
                value={newEvent.start ? moment(newEvent.start).format('YYYY-MM-DD') : ''}
                onChange={(e) => {
                  const newDate = moment(e.target.value).toDate();
                  setNewEvent({ 
                    ...newEvent, 
                    start: newDate,
                    end: moment(newDate).add(1, 'hour').toDate()
                  });
                }}
              />
            </Form.Group>
            
            <Row className="mb-3">
              <Form.Label>Start Time</Form.Label>
              <Col>
                <Form.Select
                  value={newEvent.startHour}
                  onChange={(e) => setNewEvent({ ...newEvent, startHour: e.target.value })}
                >
                  {hours.map(hour => (
                    <option key={`start-hour-${hour}`} value={hour}>{hour}</option>
                  ))}
                </Form.Select>
              </Col>
              <Col>
                <Form.Select
                  value={newEvent.startMinute}
                  onChange={(e) => setNewEvent({ ...newEvent, startMinute: e.target.value })}
                >
                  {minutes.map(minute => (
                    <option key={`start-minute-${minute}`} value={minute}>{minute}</option>
                  ))}
                </Form.Select>
              </Col>
            </Row>
            
            <Row className="mb-3">
              <Form.Label>End Time</Form.Label>
              <Col>
                <Form.Select
                  value={newEvent.endHour}
                  onChange={(e) => setNewEvent({ ...newEvent, endHour: e.target.value })}
                >
                  {hours.map(hour => (
                    <option key={`end-hour-${hour}`} value={hour}>{hour}</option>
                  ))}
                </Form.Select>
              </Col>
              <Col>
                <Form.Select
                  value={newEvent.endMinute}
                  onChange={(e) => setNewEvent({ ...newEvent, endMinute: e.target.value })}
                >
                  {minutes.map(minute => (
                    <option key={`end-minute-${minute}`} value={minute}>{minute}</option>
                  ))}
                </Form.Select>
              </Col>
            </Row>
            
            <Form.Group className="mb-3">
              <Form.Label>Room</Form.Label>
              <Form.Select
                value={newEvent.room}
                onChange={(e) => setNewEvent({ ...newEvent, room: e.target.value })}
              >
                {AVAILABLE_ROOMS.map(room => (
                  <option key={room} value={room}>{room}</option>
                ))}
              </Form.Select>
              {/* Display room availability status */}
              {newEvent.start && (
                <div className="mt-2">
                  <p style={{ fontSize: "0.9rem", color: "#666" }}>Room availability on {moment(newEvent.start).format('MMM DD, YYYY')}:</p>
                  <ul style={{ fontSize: "0.85rem", paddingLeft: "20px" }}>
                    {getRoomAvailabilities().map(({ room, available, events }) => (
                      <li key={room} style={{ color: available ? "#28a745" : "#dc3545" }}>
                        {room}: {available ? "Available all day" : `Booked (${events.length} event${events.length > 1 ? 's' : ''})`}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Reason</Form.Label>
              <Form.Control 
                as="textarea" 
                rows={3}
                value={newEvent.reason} 
                onChange={(e) => setNewEvent({ ...newEvent, reason: e.target.value })} 
                placeholder="Enter booking reason"
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button 
            variant="link" 
            className="btn-outline-premium text-decoration-none"
            onClick={() => setShowModal(false)}
          >
            Cancel
          </Button>
          <Button 
            variant="link" 
            className="btn-premium text-decoration-none"
            onClick={handleBookSlot}
          >
            {newEvent.id ? 'Update Booking' : 'Request Booking'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default MyCalendar;