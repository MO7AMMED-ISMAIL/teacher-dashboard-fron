// src/pages/teacher/TeacherDashboard.jsx
import React, { useEffect, useState } from 'react';
import {
    Box, Grid, Card, CardContent, Typography, useTheme, Button,
    Stack, Skeleton, Alert, Chip, List, ListItem, ListItemText,
} from '@mui/material';
import {
    People, MenuBook, Schedule, FactCheck, AccessTime, Add,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

import { selectCurrentUser } from '../../store';
import dashboardApi from '../../api/services/dashboardApi';

const fmtDate = (iso) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString('ar-EG', { month: 'short', day: 'numeric' });
};

const TeacherDashboard = () => {
    const user = useSelector(selectCurrentUser);
    const theme = useTheme();
    const navigate = useNavigate();

    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        dashboardApi.getTeacherDashboard()
            .then((res) => {
                if (!cancelled) setData(res.data.data);
            })
            .catch((err) => {
                if (!cancelled) setError(err.response?.data?.message || 'فشل تحميل لوحة التحكم');
            })
            .finally(() => { if (!cancelled) setLoading(false); });
        return () => { cancelled = true; };
    }, []);

    const stats = data ? [
        { label: 'إجمالي الطلاب', value: data.totalStudents,        icon: <People />,    color: theme.palette.primary.main },
        { label: 'المواد',         value: data.totalSubjects,        icon: <MenuBook />,  color: theme.palette.accents.teal },
        { label: 'حصص اليوم',      value: data.todayClasses?.length || 0, icon: <Schedule />, color: theme.palette.accents.amber },
        { label: 'نسبة الحضور',    value: `${data.overallAttendanceRate || 0}%`, icon: <FactCheck />, color: theme.palette.accents.purple },
    ] : [];

    return (
        <Box>
            <Typography variant="h5" fontWeight={700} mb={3}>
                مرحباً، {user?.name || 'معلم'} 👋
            </Typography>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            {/* Quick actions */}
            <Stack direction="row" spacing={1} flexWrap="wrap" gap={1} mb={3}>
                <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/teacher/students')}>
                    إضافة طالب
                </Button>
                <Button variant="outlined" startIcon={<FactCheck />} onClick={() => navigate('/teacher/attendance')}>
                    تسجيل الحضور
                </Button>
                <Button variant="outlined" startIcon={<Schedule />} onClick={() => navigate('/teacher/schedule')}>
                    الجدول
                </Button>
            </Stack>

            {/* Stats */}
            <Grid container spacing={3} mb={3}>
                {loading ? (
                    Array.from({ length: 4 }).map((_, i) => (
                        <Grid size={{ xs: 12, sm: 6, md: 3 }} key={i}>
                            <Card>
                                <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <Skeleton variant="rounded" width={48} height={48} />
                                    <Box sx={{ flexGrow: 1 }}>
                                        <Skeleton variant="text" width={60} height={32} />
                                        <Skeleton variant="text" width={100} />
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))
                ) : (
                    stats.map((s) => (
                        <Grid size={{ xs: 12, sm: 6, md: 3 }} key={s.label}>
                            <Card>
                                <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <Box
                                        sx={{
                                            bgcolor: s.color,
                                            color: 'common.white',
                                            p: 1.5,
                                            borderRadius: 2,
                                            display: 'flex',
                                        }}
                                    >
                                        {s.icon}
                                    </Box>
                                    <Box>
                                        <Typography variant="h5" fontWeight={700}>{s.value}</Typography>
                                        <Typography variant="body2" color="text.secondary">{s.label}</Typography>
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))
                )}
            </Grid>

            {/* Today's classes + recent attendance */}
            <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 6 }}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" fontWeight={700} mb={2}>حصص اليوم</Typography>
                            {loading ? (
                                <Skeleton variant="rounded" height={120} />
                            ) : data?.todayClasses?.length ? (
                                <List dense>
                                    {data.todayClasses.map((c) => (
                                        <ListItem key={c._id} sx={{ borderRadius: 2, mb: 0.5, bgcolor: 'background.neutral' }}>
                                            <ListItemText
                                                primary={c.subject?.name || '—'}
                                                secondary={
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                        <AccessTime sx={{ fontSize: 14 }} />
                                                        <span>{c.startTime} - {c.endTime}</span>
                                                    </Box>
                                                }
                                            />
                                        </ListItem>
                                    ))}
                                </List>
                            ) : (
                                <Typography color="text.secondary">لا توجد حصص اليوم.</Typography>
                            )}
                        </CardContent>
                    </Card>
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" fontWeight={700} mb={2}>آخر سجلات الحضور</Typography>
                            {loading ? (
                                <Skeleton variant="rounded" height={120} />
                            ) : data?.recentAttendance?.length ? (
                                <List dense>
                                    {data.recentAttendance.map((r) => (
                                        <ListItem key={r._id} sx={{ borderRadius: 2, mb: 0.5, bgcolor: 'background.neutral' }}>
                                            <ListItemText
                                                primary={r.subject?.name || '—'}
                                                secondary={fmtDate(r.date)}
                                            />
                                            <Chip
                                                size="small"
                                                color="success"
                                                label={`${r.presentCount} / ${r.totalCount}`}
                                            />
                                        </ListItem>
                                    ))}
                                </List>
                            ) : (
                                <Typography color="text.secondary">لا توجد سجلات حضور بعد.</Typography>
                            )}
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
};

export default TeacherDashboard;
