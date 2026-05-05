// src/pages/teacher/TeacherAttendance.jsx
import React, { useState, useEffect } from 'react';
import {
    Box, Typography, Card, CardContent, Stack, MenuItem, TextField,
    CircularProgress, Alert,
} from '@mui/material';

import teacherSubjectsApi from '../../api/services/teacherSubjectsApi';
import studentsApi         from '../../api/services/studentsApi';
import attendanceApi       from '../../api/services/attendanceApi';
import AttendanceForm      from '../../component/teacher/AttendanceForm';

const todayStr = () => {
    const d = new Date();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${m}-${day}`;
};

const TeacherAttendance = () => {
    const [teacherSubjects, setTeacherSubjects] = useState([]);
    const [loadingTS, setLoadingTS]             = useState(true);

    const [teacherSubject, setTeacherSubject] = useState('');
    const [date, setDate]                     = useState(todayStr());

    const [students, setStudents]             = useState([]);
    const [existingRecords, setExistingRecords] = useState(null);
    const [loadingForm, setLoadingForm]       = useState(false);
    const [error, setError]                   = useState('');

    // Load teacher's assigned subjects
    useEffect(() => {
        let cancelled = false;
        setLoadingTS(true);
        teacherSubjectsApi.list({ isActive: true, limit: 100 })
            .then((res) => { if (!cancelled) setTeacherSubjects(res.data.data || []); })
            .catch(() => {})
            .finally(() => { if (!cancelled) setLoadingTS(false); });
        return () => { cancelled = true; };
    }, []);

    // When teacherSubject + date are selected, load enrolled students and existing attendance
    useEffect(() => {
        if (!teacherSubject || !date) {
            setStudents([]);
            setExistingRecords(null);
            return;
        }

        let cancelled = false;
        setLoadingForm(true);
        setError('');

        Promise.all([
            studentsApi.list({ teacherSubject, limit: 100 }),
            attendanceApi.list({ teacherSubject, from: date, to: date }),
        ])
            .then(([studentsRes, attendanceRes]) => {
                if (cancelled) return;
                setStudents(studentsRes.data.data || []);
                const existing = attendanceRes.data.data?.[0];
                if (existing) {
                    return attendanceApi.get(existing._id).then((fullRes) => {
                        if (!cancelled) setExistingRecords(fullRes.data.data?.records || null);
                    });
                } else {
                    setExistingRecords(null);
                }
            })
            .catch((err) => {
                if (!cancelled) setError(err.response?.data?.message || 'فشل تحميل البيانات');
            })
            .finally(() => { if (!cancelled) setLoadingForm(false); });

        return () => { cancelled = true; };
    }, [teacherSubject, date]);

    return (
        <Box>
            <Typography variant="h5" fontWeight={700} mb={3}>تسجيل الحضور</Typography>

            <Card sx={{ mb: 3 }}>
                <CardContent>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                        <TextField
                            select
                            label="المادة"
                            value={teacherSubject}
                            onChange={(e) => setTeacherSubject(e.target.value)}
                            fullWidth
                            disabled={loadingTS}
                        >
                            <MenuItem value="">— اختر المادة —</MenuItem>
                            {teacherSubjects.map((ts) => (
                                <MenuItem key={ts._id} value={ts._id}>{ts.subject?.name || '—'}</MenuItem>
                            ))}
                        </TextField>

                        <TextField
                            label="التاريخ"
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            fullWidth
                            InputLabelProps={{ shrink: true }}
                        />
                    </Stack>
                </CardContent>
            </Card>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            {!teacherSubject || !date ? (
                <Alert severity="info">اختر المادة والتاريخ لبدء تسجيل الحضور</Alert>
            ) : loadingForm ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                    <CircularProgress />
                </Box>
            ) : (
                <>
                    {existingRecords && (
                        <Alert severity="info" sx={{ mb: 2 }}>
                            يوجد سجل حضور محفوظ مسبقاً لهذه المادة في هذا التاريخ — التعديل سيحدّث السجل.
                        </Alert>
                    )}
                    <AttendanceForm
                        teacherSubject={teacherSubject}
                        date={date}
                        students={students}
                        existingRecords={existingRecords}
                        onSaved={() => {}}
                    />
                </>
            )}
        </Box>
    );
};

export default TeacherAttendance;
