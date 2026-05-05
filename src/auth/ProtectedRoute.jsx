import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectIsAuth, selectRole } from '../store';

/**
 * @param {string|string[]} allowedRoles - roles allowed to access this route
 */
const ProtectedRoute = ({ allowedRoles }) => {
    const isAuthenticated = useSelector(selectIsAuth);
    const role = useSelector(selectRole);

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles) {
        const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
        if (!roles.includes(role)) {
            // Authenticated but wrong role → redirect to their own home
            return <Navigate to={role === 'admin' ? '/admin' : '/teacher'} replace />;
        }
    }

    return <Outlet />;
};

export default ProtectedRoute;