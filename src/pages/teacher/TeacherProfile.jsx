// src/pages/teacher/TeacherProfile.jsx
import React, { useState } from 'react';
import {
    Box, Typography, Card, CardContent, Avatar,
    TextField, Button, Divider, Stack, Grid,
} from '@mui/material';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../../store';
import { Edit, Save } from '@mui/icons-material';

const TeacherProfile = () => {
    const user = useSelector(selectCurrentUser);
    const [editing, setEditing] = useState(false);

    return (
        <Box>
            <Typography variant="h5" fontWeight={700} mb={3}>My Profile</Typography>
            <Grid container spacing={3}>
                {/* Avatar card */}
                <Grid size={{ xs: 12, md: 4 }}>
                    <Card sx={{ textAlign: 'center', py: 4 }}>
                        <Avatar
                            sx={{
                                width: 100,
                                height: 100,
                                mx: 'auto',
                                mb: 2,
                                bgcolor: 'primary.main',
                                color: 'primary.contrastText',
                                fontSize: 40,
                            }}
                        >
                            {user?.name?.[0]?.toUpperCase() || 'T'}
                        </Avatar>
                        <Typography variant="h6" fontWeight={700}>{user?.name || 'Teacher'}</Typography>
                        <Typography variant="body2" color="text.secondary">{user?.email}</Typography>
                        <Typography
                            variant="caption"
                            sx={{
                                bgcolor: 'primary.light',
                                color: 'primary.contrastText',
                                px: 2,
                                py: 0.5,
                                borderRadius: 10,
                                display: 'inline-block',
                                mt: 1,
                            }}
                        >
                            Teacher
                        </Typography>
                    </Card>
                </Grid>

                {/* Info card */}
                <Grid size={{ xs: 12, md: 8 }}>
                    <Card>
                        <CardContent>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                <Typography variant="h6" fontWeight={600}>Personal Information</Typography>
                                <Button
                                    startIcon={editing ? <Save /> : <Edit />}
                                    variant={editing ? 'contained' : 'outlined'}
                                    size="small"
                                    onClick={() => setEditing(!editing)}
                                >
                                    {editing ? 'Save' : 'Edit'}
                                </Button>
                            </Box>
                            <Divider sx={{ mb: 2 }} />
                            <Stack spacing={2}>
                                <TextField label="Full Name"  defaultValue={user?.name  || ''} disabled={!editing} />
                                <TextField label="Email"      defaultValue={user?.email || ''} disabled={!editing} />
                                <TextField label="Phone"      defaultValue="+20 100 000 0000"  disabled={!editing} />
                                <TextField label="Subject"    defaultValue="Mathematics"       disabled={!editing} />
                                <TextField label="Department" defaultValue="Science Department" disabled={!editing} />
                            </Stack>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
};

export default TeacherProfile;
