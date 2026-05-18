// src/pages/admin/AdminDashboard.jsx
import React, { useEffect, useState } from 'react';
import {
    Box, Grid, Card, CardContent, Typography, useTheme,
    Stack, Skeleton, Alert, Chip, List, ListItem, ListItemText, Divider,
} from '@mui/material';
import {
    People, School, MenuBook, Link, HowToReg,
    FactCheck, Schedule, Warning, ErrorOutline,
} from '@mui/icons-material';
import adminDashboardApi from '../../api/services/adminDashboardApi';

const AdminDashboard = () => {
    const theme = useTheme();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let cancelled = false;
        adminDashboardApi.getAdminDashboard()
            .then((res) => {
                if (!cancelled) setData(res.data.data);
            })
            .catch((err) => {
                if (!cancelled) setError(err.response?.data?.message || 'فشل تحميل بيانات لوحة التحكم');
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => { cancelled = true; };
    }, []);

    if (loading) {
        return (
            <Box>
                <Typography variant="h5" mb={3} fontWeight={700}>نظرة عامة على النظام</Typography>
                <Grid container spacing={3}>
                    {[1, 2, 3, 4, 5].map((i) => (
                        <Grid item xs={12} sm={6} md={3} lg={2.4} key={i}>
                            <Skeleton variant="rectangular" height={100} sx={{ borderRadius: 2 }} />
                        </Grid>
                    ))}
                </Grid>
            </Box>
        );
    }

    if (error) {
        return <Alert severity="error">{error}</Alert>;
    }

    const stats = [
        { label: 'المعلمون',    value: data.totals.teachers.active,    icon: <School />,    color: theme.palette.primary.main },
        { label: 'المواد الدراسية',    value: data.totals.subjects.active,    icon: <MenuBook />,  color: theme.palette.accents.teal },
        { label: 'التكليفات', value: data.totals.assignments.active, icon: <Link />,      color: theme.palette.accents.amber },
        { label: 'الطلاب',    value: data.totals.students.active,    icon: <People />,    color: theme.palette.accents.emerald },
        { label: 'التسجيلات', value: data.totals.enrollments.active, icon: <HowToReg />,  color: theme.palette.accents.purple },
        { label: 'حصص اليوم', value: data.todayClassesCount,        icon: <Schedule />,  color: theme.palette.info.main },
        { label: 'نسبة الحضور',  value: `${data.overallAttendanceRate}%`, icon: <FactCheck />, color: theme.palette.success.main },
    ];

    return (
        <Box>
            <Typography variant="h5" mb={3} fontWeight={700}>نظرة عامة على النظام</Typography>
            
            <Grid container spacing={3} mb={5}>
                {stats.map((s) => (
                    <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2.4}} key={s.label}>
                        <Card elevation={2}>
                            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                <Box
                                    sx={{
                                        bgcolor: s.color,
                                        color: 'common.white',
                                        p: 1.5,
                                        borderRadius: 2,
                                        display: 'flex',
                                        boxShadow: `0 4px 12px ${s.color}44`,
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
                ))}
            </Grid>

            <Grid container spacing={4}>
                {/* Alerts Section */}
                <Grid size={{ xs: 12, md: 6 }}>
                    <Card elevation={0} sx={{ border: `1px solid ${theme.palette.divider}`, height: '100%' }}>
                        <CardContent>
                            <Stack direction="row" alignItems="center" gap={1} mb={2}>
                                <Warning color="warning" />
                                <Typography variant="h6">معلمون بدون مواد مكلّفة</Typography>
                            </Stack>
                            <Divider sx={{ mb: 2 }} />
                            {data.alerts.teachersWithoutSubjects.length > 0 ? (
                                <List>
                                    {data.alerts.teachersWithoutSubjects.map((t) => (
                                        <ListItem key={t._id} divider>
                                            <ListItemText primary={t.name} secondary="لم يتم العثور على تكليفات نشطة" />
                                            <Chip label="يحتاج إجراء" size="small" color="warning" variant="outlined" />
                                        </ListItem>
                                    ))}
                                </List>
                            ) : (
                                <Typography color="text.secondary" align="center" py={4}>
                                    جميع المعلمين النشطين لديهم مواد مكلّفة.
                                </Typography>
                            )}
                        </CardContent>
                    </Card>
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                    <Card elevation={0} sx={{ border: `1px solid ${theme.palette.divider}`, height: '100%' }}>
                        <CardContent>
                            <Stack direction="row" alignItems="center" gap={1} mb={2}>
                                <ErrorOutline color="error" />
                                <Typography variant="h6">مواد بدون معلمين</Typography>
                            </Stack>
                            <Divider sx={{ mb: 2 }} />
                            {data.alerts.subjectsWithoutTeachers.length > 0 ? (
                                <List>
                                    {data.alerts.subjectsWithoutTeachers.map((s) => (
                                        <ListItem key={s._id} divider>
                                            <ListItemText primary={s.name} secondary="لا يوجد معلمون يدرّسون هذه المادة" />
                                            <Chip label="غير مغطى" size="small" color="error" variant="outlined" />
                                        </ListItem>
                                    ))}
                                </List>
                            ) : (
                                <Typography color="text.secondary" align="center" py={4}>
                                    جميع المواد النشطة مكلّفة لمعلم واحد على الأقل.
                                </Typography>
                            )}
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
};

export default AdminDashboard;
