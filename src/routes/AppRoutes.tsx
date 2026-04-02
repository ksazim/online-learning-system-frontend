// routes/AppRoutes.jsx
import { Routes, Route, Navigate } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';
// import AuthLayout from '../layouts/AuthLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';
import GuestRoute from './components/GuestRoute';

// Public Pages
import Home from '../pages/public/Home';
import About from '../pages/public/About';
import CourseList from '../pages/public/CourseList';
import CoursePage from '../pages/public/CoursePage';
import ContactPage from '../pages/public/Contact';
import AssessmentPage from '../pages/public/AssessmentPage';
import Verification from '../pages/public/Verification';

// Auth Pages
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import ForgotPassword from '../pages/auth/ForgotPassword';
import ResetPassword from '../pages/auth/ResetPassword';

// Dashboard Pages
import Dashboard from '../pages/dashboard/user/Dashboard';
import Profile from '../pages/dashboard/user/Profile';
import ProfileEdit from '../pages/dashboard/user/ProfileEdit';
import Settings from '../pages/dashboard/user/Settings';
import MyCourses from '../pages/dashboard/user/MyCourses';
import AdminCourseList from '../pages/dashboard/subscriber/course/List';
import AdminClassList from '../pages/dashboard/subscriber/class/List';
import AdminCategoryList from '../pages/dashboard/subscriber/academy/category/List';
import AdminEnrollmentList from '../pages/dashboard/subscriber/enrollment/List';
import AdminInstructorList from '../pages/dashboard/subscriber/instructor/List';
import AdminStudentList from '../pages/dashboard/subscriber/student/List';
import AdminContactList from '../pages/dashboard/subscriber/contact/List';
import AdminSetupList from '../pages/dashboard/subscriber/setup/Setup';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public routes - Accessible to everyone */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/course/:slug" element={<CoursePage />} />
        <Route path="/courses" element={<CourseList />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/verified/:token" element={<Verification />} />
        <Route path="/course/:courseSlug/:testSlug" element={<AssessmentPage />} />
        {/* <Route path="/assessment/:assessmentId" element={<AssessmentPage />} /> */}
      </Route>

      {/* Guest routes - Only accessible when NOT logged in */}
      <Route element={<GuestRoute />}>
        <Route element={<PublicLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Route>
      </Route>

      {/* Protected routes - Only accessible when logged in */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/dashboard/profile" element={<Profile />} />
          <Route path="/dashboard/profile/edit" element={<ProfileEdit />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/dashboard/my-courses" element={<MyCourses />} />
          <Route path="/dashboard/courses" element={<AdminCourseList />} />
          <Route path="/dashboard/classes" element={<AdminClassList />} />
          <Route path="/dashboard/category" element={<AdminCategoryList />} />
          <Route path="/dashboard/enrollments" element={<AdminEnrollmentList />} />
          <Route path="/dashboard/instructors" element={<AdminInstructorList />} />
          <Route path="/dashboard/students" element={<AdminStudentList />} />
          <Route path="/dashboard/contacts" element={<AdminContactList />} />
          <Route path="/dashboard/setup" element={<AdminSetupList />} />
        </Route>
      </Route>

      {/* Catch all - redirect to home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;