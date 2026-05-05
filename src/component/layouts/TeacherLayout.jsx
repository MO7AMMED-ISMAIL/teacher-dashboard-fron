// src/layouts/TeacherLayout.jsx
import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
    AppBar, Box, CssBaseline, Divider, Drawer, IconButton,
    List, ListItem, ListItemButton, ListItemIcon, ListItemText,
    Toolbar, Typography, Avatar, Menu, MenuItem, Tooltip,
} from '@mui/material';
import {
    Menu as MenuIcon, Dashboard, Class, Assignment,
    Schedule, AccountCircle, Logout, People, FactCheck, History, MenuBook,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { logout, selectCurrentUser } from '../../store/index';

const DRAWER_WIDTH = 240;

const teacherNavItems = [
    { label: 'لوحة التحكم', icon: <Dashboard />, path: '/teacher' },
    { label: 'الطلاب', icon: <People />, path: '/teacher/students' },
    { label: 'المواد الدراسية', icon: <MenuBook />, path: '/teacher/subjects' },
    { label: 'التكليفات (الاختبارات)', icon: <Assignment />, path: '/teacher/assignments' },
    { label: 'الجدول', icon: <Schedule />, path: '/teacher/schedule' },
    { label: 'تسجيل الحضور', icon: <FactCheck />, path: '/teacher/attendance' },
    { label: 'سجل الحضور', icon: <History />, path: '/teacher/attendance/history' },
    { label: 'الملف الشخصي', icon: <AccountCircle />, path: '/teacher/profile' },
];

const TeacherLayout = () => {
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
            <Toolbar sx={{ bgcolor: 'secondary.dark', color: 'secondary.contrastText' }}>
                <Class sx={{ ml: 1 }} />
                <Typography variant="h6" fontWeight={700}>بوابة المعلم</Typography>
            </Toolbar>
            <Divider />
            <List>
                {teacherNavItems.map((item) => (
                    <ListItem key={item.label} disablePadding>
                        <ListItemButton
                            component={NavLink}
                            to={item.path}
                            end={item.path === '/teacher'}
                            sx={{
                                '&.active': {
                                    bgcolor: 'secondary.main',
                                    color: 'secondary.contrastText',
                                    '& .MuiListItemIcon-root': { color: 'secondary.contrastText' },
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
            <AppBar position="fixed" sx={{ zIndex: (t) => t.zIndex.drawer + 1, bgcolor: 'secondary.dark' }}>
                <Toolbar>
                    <IconButton color="inherit" edge="start" onClick={() => setMobileOpen(!mobileOpen)} sx={{ mr: 2, display: { sm: 'none' } }}>
                        <MenuIcon />
                    </IconButton>
                    <Typography variant="h6" sx={{ flexGrow: 1 }}>
                        مرحباً، {user?.name || 'معلم'}
                    </Typography>
                    <Tooltip title={user?.name || 'Teacher'}>
                        <IconButton onClick={(e) => setAnchorEl(e.currentTarget)}>
                            <Avatar sx={{ bgcolor: 'primary.main', width: 36, height: 36 }}>
                                {user?.name?.[0]?.toUpperCase() || 'T'}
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

            <Drawer variant="permanent" sx={{ display: { xs: 'none', sm: 'block' }, width: DRAWER_WIDTH, flexShrink: 0, '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' } }}>
                {drawer}
            </Drawer>

            <Drawer variant="temporary" open={mobileOpen} onClose={() => setMobileOpen(false)} ModalProps={{ keepMounted: true }} sx={{ display: { xs: 'block', sm: 'none' }, '& .MuiDrawer-paper': { width: DRAWER_WIDTH } }}>
                {drawer}
            </Drawer>

            <Box component="main" sx={{ flexGrow: 1, p: 3, mt: 8 }}>
                <Outlet />
            </Box>
        </Box>
    );
};

export default TeacherLayout;