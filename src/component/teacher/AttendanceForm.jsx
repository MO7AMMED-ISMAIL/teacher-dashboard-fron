// src/component/teacher/AttendanceForm.jsx
import React, { useState, useEffect } from 'react';
import {
    Box, Typography, Card, Stack, Button, ToggleButton, ToggleButtonGroup,
    CircularProgress, Alert, Chip,
} from '@mui/material';

import attendanceApi from '../../api/services/attendanceApi';

const STATUS_LABELS = {
    present: 'حاضر',
    absent: 'غائب',
    late: 'متأخر',
};

const STATUS_COLORS = {
    present: 'success',
    absent: 'error',
    late: 'warning',
};

/**
 * Props:
 *   teacherSubject — teacherSubject id
 *   date           — date string YYYY-MM-DD
 *   students       — array of student docs (with _id, fullName, studentNumber)
 *   existingRecords — array of { student, status } if attendance already saved
 *   onSaved        — callback after successful save
 */
const AttendanceForm = ({ teacherSubject, date, students, existingRecords, onSaved }) => {
    const [statuses, setStatuses] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Initialize statuses from existing records (if any) or default to 'present'
    useEffect(() => {
        const initial = {};
        for (const s of students) {
            const existing = existingRecords?.find(r => (r.student?._id || r.student) === s._id);
            initial[s._id] = existing?.status || 'present';
        }
        setStatuses(initial);
    }, [students, existingRecords]);

    const setStatus = (studentId, status) => {
        if (!status) return;
        setStatuses(prev => ({ ...prev, [studentId]: status }));
    };

    const handleSubmit = async () => {
        setSubmitting(true);
        setError('');
        setSuccess('');
        try {
            const records = students.map(s => ({
                student: s._id,
                status: statuses[s._id] || 'present',
            }));
            await attendanceApi.submit({ teacherSubject, date, records });
            setSuccess('تم حفظ الحضور بنجاح');
            if (onSaved) onSaved();
        } catch (err) {
            setError(err.response?.data?.message || 'فشل حفظ الحضور');
        } finally {
            setSubmitting(false);
        }
    };

    if (!students || students.length === 0) {
        return <Alert severity="info">لا يوجد طلاب مسجلين في هذه المادة.</Alert>;
    }

    return (
        <Box>
            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

            <Stack spacing={1.5}>
                {students.map((s) => (
                    <Card key={s._id} sx={{ p: 2 }}>
                        <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" spacing={2}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexGrow: 1 }}>
                                <Chip label={s.studentNumber} size="small" color="primary" variant="outlined" />
                                <Typography variant="body1" fontWeight={600}>{s.fullName}</Typography>
                            </Box>
                            <ToggleButtonGroup
                                value={statuses[s._id] || 'present'}
                                exclusive
                                onChange={(_, val) => setStatus(s._id, val)}
                                size="small"
                            >
                                {Object.keys(STATUS_LABELS).map((status) => (
                                    <ToggleButton
                                        key={status}
                                        value={status}
                                        color={STATUS_COLORS[status]}
                                    >
                                        {STATUS_LABELS[status]}
                                    </ToggleButton>
                                ))}
                            </ToggleButtonGroup>
                        </Stack>
                    </Card>
                ))}
            </Stack>

            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                    variant="contained"
                    size="large"
                    onClick={handleSubmit}
                    disabled={submitting}
                >
                    {submitting ? <CircularProgress size={22} color="inherit" /> : 'حفظ الحضور'}
                </Button>
            </Box>
        </Box>
    );
};

export default AttendanceForm;
