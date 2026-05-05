// src/layouts/AdminLayout.jsx
import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
    AppBar, Box, CssBaseline, Divider, Drawer, IconButton,
    List, ListItem, ListItemButton, ListItemIcon, ListItemText,
    Toolbar, Typography, Avatar, Menu, MenuItem, Tooltip,
} from '@mui/material';
import {
    Menu as MenuIcon, Dashboard, People, School,
    BarChart, Settings, Logout, AdminPanelSettings, MenuBook, Link, HowToReg,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { logout, selectCurrentUser } from '../../store/index';

const DRAWER_WIDTH = 240;

const adminNavItems = [
    { label: 'لوحة التحكم', icon: <Dashboard />, path: '/admin' },
    { label: 'المعلمون', icon: <School />, path: '/admin/teachers' },
    { label: 'التقارير', icon: <BarChart />, path: '/admin/reports' },
    { label: 'الإعدادات', icon: <Settings />, path: '/admin/settings' },
];

const AdminLayout = () => {
    const dispatch = useDispatch();
    const user = useSelector(selectCurrentUser);
    const navigate = useNavigate();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null);

    const handleLogout = () => {
        dispatch(logout());
        navigate('/login');
    };

    const drawer = (
        <Box>
            <Toolbar sx={{ bgcolor: 'primary.main', color: 'primary.contrastText' }}>
                <AdminPanelSettings sx={{ ml: 1 }} />
                <Typography variant="h6" fontWeight={700}>لوحة الإدارة</Typography>
            </Toolbar>
            <Divider />
            <List>
                {adminNavItems.map((item) => (
                    <ListItem key={item.label} disablePadding>
                        <ListItemButton
                            component={NavLink}
                            to={item.path}
                            end={item.path === '/admin'}
                            sx={{
                                '&.active': {
                                    bgcolor: 'primary.light',
                                    color: 'primary.contrastText',
                                    '& .MuiListItemIcon-root': { color: 'primary.contrastText' },
                                },
                                borderRadius: 1,
                                mx: 1,
                                my: 0.3,
                            }}
                        >
                            <ListItemIcon>{item.icon}</ListItemIcon>
                            <ListItemText primary={item.label} />
                        </ListItemButton>
                    </ListItem>
                ))}
            </List>
        </Box>
    );

    return (
        <Box sx={{ display: 'flex' }}>
            <CssBaseline />
            <AppBar position="fixed" sx={{ zIndex: (t) => t.zIndex.drawer + 1 }}>
                <Toolbar>
                    <IconButton color="inherit" edge="start" onClick={() => setMobileOpen(!mobileOpen)} sx={{ ml: 2, display: { sm: 'none' } }}>
                        <MenuIcon />
                    </IconButton>
                    <Typography variant="h6" sx={{ flexGrow: 1 }}>نظام إدارة المعلمين</Typography>
                    <Tooltip title={user?.name || 'المدير'}>
                        <IconButton onClick={(e) => setAnchorEl(e.currentTarget)}>
                            <Avatar sx={{ bgcolor: 'secondary.main', width: 36, height: 36 }}>
                                {user?.name?.[0]?.toUpperCase() || 'A'}
                            </Avatar>
                        </IconButton>
                    </Tooltip>
                    <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
                        <MenuItem disabled>{user?.email}</MenuItem>
                        <Divider />
                        <MenuItem onClick={handleLogout}><Logout sx={{ ml: 1 }} fontSize="small" /> تسجيل الخروج</MenuItem>
                    </Menu>
                </Toolbar>
            </AppBar>

            {/* Desktop Drawer */}
            <Drawer variant="permanent" sx={{ display: { xs: 'none', sm: 'block' }, width: DRAWER_WIDTH, flexShrink: 0, '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' } }}>
                {drawer}
            </Drawer>

            {/* Mobile Drawer */}
            <Drawer variant="temporary" open={mobileOpen} onClose={() => setMobileOpen(false)} ModalProps={{ keepMounted: true }} sx={{ display: { xs: 'block', sm: 'none' }, '& .MuiDrawer-paper': { width: DRAWER_WIDTH } }}>
                {drawer}
            </Drawer>

            <Box component="main" sx={{ flexGrow: 1, p: 3, mt: 8 }}>
                <Outlet />
            </Box>
        </Box>
    );
};

export default AdminLayout;