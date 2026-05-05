// src/pages/admin/AdminReports.jsx
import React from 'react';
import {
    Box, Typography, Grid, Card, CardContent, LinearProgress, useTheme,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { TrendingUp, TrendingDown, School, People } from '@mui/icons-material';

const AdminReports = () => {
    const theme = useTheme();

    const stats = [
        { label: 'نسبة النجاح',       value: 87, color: theme.palette.success.main, icon: <TrendingUp />,   desc: '+4% من الشهر الماضي' },
        { label: 'نسبة الرسوب',       value: 13, color: theme.palette.error.main,   icon: <TrendingDown />, desc: '-4% من الشهر الماضي' },
        { label: 'نسبة الحضور', value: 92, color: theme.palette.info.main,    icon: <School />,       desc: '+1% من الشهر الماضي' },
        { label: 'نسبة التسجيل', value: 78, color: theme.palette.accents.purple, icon: <People />,     desc: '+8% من الشهر الماضي' },
    ];

    return (
        <Box>
            <Typography variant="h5" fontWeight={700} mb={3}>التقارير والتحليلات</Typography>
            <Grid container spacing={3}>
                {stats.map((s) => (
                    <Grid size={{ xs: 12, sm: 6 }} key={s.label}>
                        <Card>
                            <CardContent>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                                    <Box
                                        sx={{
                                            bgcolor: s.color,
                                            color: 'common.white',
                                            p: 1,
                                            borderRadius: 2,
                                            display: 'flex',
                                        }}
                                    >
                                        {s.icon}
                                    </Box>
                                    <Box>
                                        <Typography variant="h6" fontWeight={700}>{s.label}</Typography>
                                        <Typography variant="caption" color="text.secondary">{s.desc}</Typography>
                                    </Box>
                                    <Typography
                                        variant="h4"
                                        fontWeight={800}
                                        sx={{ ml: 'auto', color: s.color }}
                                    >
                                        {s.value}%
                                    </Typography>
                                </Box>
                                <LinearProgress
                                    variant="determinate"
                                    value={s.value}
                                    sx={{
                                        height: 10,
                                        borderRadius: 5,
                                        bgcolor: alpha(s.color, 0.12),
                                        '& .MuiLinearProgress-bar': { bgcolor: s.color, borderRadius: 5 },
                                    }}
                                />
                            </CardContent>
                        </Card>
                    </Grid>
                ))}
            </Grid>
        </Box>
    );
};

export default AdminReports;
