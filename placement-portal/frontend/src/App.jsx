/**
 * App — Root component with React Router and role-based routing.
 */
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './store/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Auth pages
import Login from './pages/Login';
import Register from './pages/Register';

// Student pages
import StudentDashboard from './pages/student/Dashboard';
import Jobs from './pages/student/Jobs';
import JobDetail from './pages/student/JobDetail';
import MyApplications from './pages/student/MyApplications';
import Profile from './pages/student/Profile';
import SkillGaps from './pages/student/SkillGaps';
import OfferCompare from './pages/student/OfferCompare';

// Company pages
import CompanyDashboard from './pages/company/Dashboard';
import NewJob from './pages/company/NewJob';
import JobApplicants from './pages/company/JobApplicants';

// Admin pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminStudents from './pages/admin/Students';
import AdminCompanies from './pages/admin/Companies';
import AdminDrives from './pages/admin/Drives';
import DrivePredictor from './pages/admin/DrivePredictor';
import AdminAlumni from './pages/admin/Alumni';
import AdminAnalytics from './pages/admin/Analytics';

function AppRoutes() {
  const { user } = useAuth();

  // Smart redirect for root path based on role
  const getDefaultRoute = () => {
    if (!user) return '/login';
    if (user.role === 'admin') return '/admin/dashboard';
    if (user.role === 'company') return '/company/dashboard';
    return '/dashboard';
  };

  return (
    <>
      {user && <Navbar />}
      <Routes>
        {/* Public */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Student */}
        <Route path="/dashboard" element={<ProtectedRoute roles={['student']}><StudentDashboard /></ProtectedRoute>} />
        <Route path="/jobs" element={<ProtectedRoute roles={['student', 'admin']}><Jobs /></ProtectedRoute>} />
        <Route path="/jobs/:id" element={<ProtectedRoute roles={['student', 'admin']}><JobDetail /></ProtectedRoute>} />
        <Route path="/my-applications" element={<ProtectedRoute roles={['student']}><MyApplications /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute roles={['student']}><Profile /></ProtectedRoute>} />
        <Route path="/skill-gaps" element={<ProtectedRoute roles={['student']}><SkillGaps /></ProtectedRoute>} />
        <Route path="/offer-compare" element={<ProtectedRoute roles={['student']}><OfferCompare /></ProtectedRoute>} />

        {/* Company */}
        <Route path="/company/dashboard" element={<ProtectedRoute roles={['company']}><CompanyDashboard /></ProtectedRoute>} />
        <Route path="/company/jobs/new" element={<ProtectedRoute roles={['company']}><NewJob /></ProtectedRoute>} />
        <Route path="/company/jobs/:id" element={<ProtectedRoute roles={['company', 'admin']}><JobApplicants /></ProtectedRoute>} />

        {/* Admin */}
        <Route path="/admin/dashboard" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/students" element={<ProtectedRoute roles={['admin']}><AdminStudents /></ProtectedRoute>} />
        <Route path="/admin/companies" element={<ProtectedRoute roles={['admin']}><AdminCompanies /></ProtectedRoute>} />
        <Route path="/admin/drives" element={<ProtectedRoute roles={['admin']}><AdminDrives /></ProtectedRoute>} />
        <Route path="/admin/drive-predictor" element={<ProtectedRoute roles={['admin']}><DrivePredictor /></ProtectedRoute>} />
        <Route path="/admin/alumni" element={<ProtectedRoute roles={['admin']}><AdminAlumni /></ProtectedRoute>} />
        <Route path="/admin/analytics" element={<ProtectedRoute roles={['admin']}><AdminAnalytics /></ProtectedRoute>} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to={getDefaultRoute()} replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
