// src/pages/admin/AdminSettings.jsx
import React, { useState } from 'react';
import {
    Box, Typography, Card, CardContent, TextField,
    Button, Divider, Switch, FormControlLabel, Stack,
} from '@mui/material';

const AdminSettings = () => {
    const [notifications, setNotifications] = useState(true);
    const [emailAlerts, setEmailAlerts] = useState(false);

    return (
        <Box>
            <Typography variant="h5" fontWeight={700} mb={3}>الإعدادات</Typography>

            <Stack spacing={3}>
                <Card>
                    <CardContent>
                        <Typography variant="h6" fontWeight={600} mb={2}>معلومات المدرسة</Typography>
                        <Stack spacing={2}>
                            <TextField label="اسم المدرسة" defaultValue="مدرستي" fullWidth />
                            <TextField label="البريد الإلكتروني للمسؤول" defaultValue="admin@school.com" fullWidth />
                            <TextField label="رقم الهاتف" defaultValue="+20 100 000 0000" fullWidth />
                            <Button variant="contained" sx={{ alignSelf: 'flex-start' }}>حفظ التغييرات</Button>
                        </Stack>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent>
                        <Typography variant="h6" fontWeight={600} mb={2}>الإشعارات</Typography>
                        <Divider sx={{ mb: 2 }} />
                        <Stack spacing={1}>
                            <FormControlLabel
                                control={<Switch checked={notifications} onChange={(e) => setNotifications(e.target.checked)} />}
                                label="إشعارات فورية"
                            />
                            <FormControlLabel
                                control={<Switch checked={emailAlerts} onChange={(e) => setEmailAlerts(e.target.checked)} />}
                                label="تنبيهات البريد الإلكتروني"
                            />
                        </Stack>
                    </CardContent>
                </Card>
            </Stack>
        </Box>
    );
};

export default AdminSettings;