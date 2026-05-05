// src/routes/AppRoutes.jsx
import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { CircularProgress, Box } from '@mui/material';
import ProtectedRoute from '../auth/ProtectedRoute';
import { useSelector } from 'react-redux';
import { selectIsAuth, selectRole } from '../store';

// ── Lazy imports ─────────────────────────────────────────────────────────────
const LoginPage = lazy(() => import('../pages/auth/LoginPage'));

// Admin pages
const AdminLayout = lazy(() => import('../component/layouts/AdminLayout.jsx'));
const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard'));
const AdminTeachers = lazy(() => import('../pages/admin/AdminTeachers'));
const AdminStudents = lazy(() => import('../pages/admin/AdminStudents'));
const AdminReports = lazy(() => import('../pages/admin/AdminReports'));
const AdminSettings = lazy(() => import('../pages/admin/AdminSettings'));
const AdminSubjects    = lazy(() => import('../pages/admin/AdminSubjects'));
const AdminAssignments = lazy(() => import('../pages/admin/AdminAssignments'));
const AdminEnrollments = lazy(() => import('../pages/admin/AdminEnrollments'));

// Teacher pages
const TeacherLayout = lazy(() => import('../component/layouts/TeacherLayout'));
const TeacherDashboard = lazy(() => import('../pages/teacher/TeacherDashboard'));
const TeacherStudents = lazy(() => import('../pages/teacher/TeacherStudents'));
const TeacherAttendance = lazy(() => import('../pages/teacher/TeacherAttendance'));
const TeacherAttendanceHistory = lazy(() => import('../pages/teacher/TeacherAttendanceHistory'));
const TeacherClasses = lazy(() => import('../pages/teacher/TeacherClasses'));
const TeacherAssignments = lazy(() => import('../pages/teacher/TeacherAssignments'));
const TeacherSchedule = lazy(() => import('../pages/teacher/TeacherSchedule'));
const TeacherProfile = lazy(() => import('../pages/teacher/TeacherProfile'));

const NotFound = lazy(() => import('../component/comman/NotFound.jsx'));

// ── Loading Fallback ──────────────────────────────────────────────────────────
const PageLoader = () => (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <CircularProgress />
    </Box>
);

// ── Root redirect based on role ───────────────────────────────────────────────
const RootRedirect = () => {
    const isAuthenticated = useSelector(selectIsAuth);
    const role = useSelector(selectRole);
    if (!isAuthenticated) return <Navigate to="/login" replace />;
    return <Navigate to={role === 'admin' ? '/admin' : '/teacher'} replace />;
};

// ── Routes ────────────────────────────────────────────────────────────────────
const AppRoutes = () => (
    <Suspense fallback={<PageLoader />}>
        <Routes>
            {/* Public */}
            <Route path="/login" element={<LoginPage />} />

            {/* Root redirect */}
            <Route path="/" element={<RootRedirect />} />

            {/* Admin routes — role: admin only */}
            <Route element={<ProtectedRoute allowedRoles="admin" />}>
                <Route element={<AdminLayout />}>
                    <Route path="/admin" element={<AdminDashboard />} />
                    <Route path="/admin/teachers" element={<AdminTeachers />} />
                    <Route path="/admin/subjects"     element={<AdminSubjects />} />
                    <Route path="/admin/assignments"  element={<AdminAssignments />} />
                    <Route path="/admin/enrollments"  element={<AdminEnrollments />} />
                    <Route path="/admin/students"     element={<AdminStudents />} />
                    <Route path="/admin/reports" element={<AdminReports />} />
                    <Route path="/admin/settings" element={<AdminSettings />} />
                </Route>
            </Route>

            {/* Teacher routes — role: teacher only */}
            <Route element={<ProtectedRoute allowedRoles="teacher" />}>
                <Route element={<TeacherLayout />}>
                    <Route path="/teacher" element={<TeacherDashboard />} />
                    <Route path="/teacher/students" element={<TeacherStudents />} />
                    <Route path="/teacher/subjects" element={<AdminSubjects />} />
                    <Route path="/teacher/attendance" element={<TeacherAttendance />} />
                    <Route path="/teacher/attendance/history" element={<TeacherAttendanceHistory />} />
                    <Route path="/teacher/classes" element={<TeacherClasses />} />
                    <Route path="/teacher/assignments" element={<TeacherAssignments />} />
                    <Route path="/teacher/schedule" element={<TeacherSchedule />} />
                    <Route path="/teacher/profile" element={<TeacherProfile />} />
                </Route>
            </Route>

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
        </Routes>
    </Suspense>
);

export default AppRoutes;