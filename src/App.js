import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './components/auth/AuthContext';
import LoginPage from './components/auth/LoginPage';
import BookingForm from './components/booking/BookingForm';
import BookingRequests from './components/booking/BookingRequests';
import Navbar from './components/navigation/Navbar';
import MyCalendar from './MyCalendar';
import UserManagement from './components/admin/UserManagement';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Navbar />
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/book" element={<BookingForm />} />
            <Route path="/booking" element={<BookingForm />} />
            <Route path="/requests" element={<BookingRequests />} />
            <Route path="/calendar" element={<MyCalendar />} />
            <Route path="/users" element={<UserManagement />} />
            <Route path="/" element={<Navigate to="/login" />} />
            {/* Add more routes as needed */}
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;