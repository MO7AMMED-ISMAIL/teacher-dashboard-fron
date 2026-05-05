// src/pages/teacher/TeacherClasses.jsx
import React from 'react';
import {
    Box, Typography, Grid, Card, CardContent, Chip, LinearProgress, useTheme,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { People, AccessTime } from '@mui/icons-material';

const TeacherClasses = () => {
    const theme = useTheme();

    const mockClasses = [
        { id: 1, name: 'Mathematics – Grade 10', students: 28, schedule: 'Sun / Tue / Thu  9:00 AM',  progress: 65, color: theme.palette.primary.main       },
        { id: 2, name: 'Mathematics – Grade 11', students: 24, schedule: 'Mon / Wed  11:00 AM',       progress: 40, color: theme.palette.accents.teal       },
        { id: 3, name: 'Mathematics – Grade 9',  students: 30, schedule: 'Sun / Tue  1:00 PM',        progress: 80, color: theme.palette.accents.amber      },
        { id: 4, name: 'Mathematics – Grade 12', students: 22, schedule: 'Wed / Fri  10:00 AM',       progress: 20, color: theme.palette.accents.purple     },
    ];

    return (
        <Box>
            <Typography variant="h5" fontWeight={700} mb={3}>My Classes</Typography>
            <Grid container spacing={3}>
                {mockClasses.map((c) => (
                    <Grid size={{ xs: 12, sm: 6 }} key={c.id}>
                        <Card sx={{ borderTop: `4px solid ${c.color}` }}>
                            <CardContent>
                                <Typography variant="h6" fontWeight={700} mb={1}>{c.name}</Typography>

                                <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                                    <Chip icon={<People fontSize="small" />}     label={`${c.students} students`} size="small" />
                                    <Chip icon={<AccessTime fontSize="small" />} label={c.schedule}              size="small" variant="outlined" />
                                </Box>

                                <Typography variant="caption" color="text.secondary">Curriculum Progress</Typography>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <LinearProgress
                                        variant="determinate"
                                        value={c.progress}
                                        sx={{
                                            flex: 1,
                                            height: 8,
                                            borderRadius: 4,
                                            bgcolor: alpha(c.color, 0.15),
                                            '& .MuiLinearProgress-bar': { bgcolor: c.color },
                                        }}
                                    />
                                    <Typography variant="caption" fontWeight={700}>{c.progress}%</Typography>
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>
                ))}
            </Grid>
        </Box>
    );
};

export default TeacherClasses;
