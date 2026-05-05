// src/component/teacher/EnrollmentManager.jsx
import React, { useEffect, useState, useCallback } from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions, Button,
    List, ListItem, ListItemText, Switch, CircularProgress, Alert,
    Typography, Divider,
} from '@mui/material';

import enrollmentsApi    from '../../api/services/enrollmentsApi';
import teacherSubjectsApi from '../../api/services/teacherSubjectsApi';

const EnrollmentManager = ({ open, student, onClose }) => {
    const [mySubjects, setMySubjects]         = useState([]);
    const [enrollments, setEnrollments]       = useState([]);
    const [loading, setLoading]               = useState(false);
    const [error, setError]                   = useState('');
    const [toggling, setToggling]             = useState(null); // tsId being toggled

    const load = useCallback(async () => {
        if (!open || !student?._id) return;
        setLoading(true);
        setError('');
        try {
            const [tsRes, enrRes] = await Promise.all([
                teacherSubjectsApi.list({ isActive: true, limit: 100 }),
                enrollmentsApi.list({ student: student._id, limit: 200 }),
            ]);
            setMySubjects(tsRes.data.data || []);
            setEnrollments(enrRes.data.data || []);
        } catch {
            setError('فشل تحميل البيانات');
        } finally {
            setLoading(false);
        }
    }, [open, student?._id]);

    useEffect(() => { load(); }, [load]);

    const isEnrolled = (tsId) =>
        enrollments.some(e => {
            const etsId = e.teacherSubject?._id || e.teacherSubject;
            return etsId?.toString() === tsId && e.isActive;
        });

    const findEnrollment = (tsId) =>
        enrollments.find(e => {
            const etsId = e.teacherSubject?._id || e.teacherSubject;
            return etsId?.toString() === tsId;
        });

    const handleToggle = async (ts) => {
        const tsId = ts._id;
        setToggling(tsId);
        try {
            if (isEnrolled(tsId)) {
                const enrollment = findEnrollment(tsId);
                if (enrollment) {
                    await enrollmentsApi.remove(enrollment._id);
                }
            } else {
                await enrollmentsApi.create({ student: student._id, teacherSubject: tsId });
            }
            await load();
        } catch (err) {
            setError(err.response?.data?.message || 'فشل تحديث التسجيل');
        } finally {
            setToggling(null);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>
                إدارة تسجيلات: {student?.fullName}
            </DialogTitle>
            <DialogContent dividers>
                {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                {loading ? (
                    <CircularProgress />
                ) : mySubjects.length === 0 ? (
                    <Typography color="text.secondary">لا توجد مواد مكلّف بها. أضف تكليفاً أولاً من صفحة التكليفات.</Typography>
                ) : (
                    <List disablePadding>
                        {mySubjects.map((ts, idx) => (
                            <React.Fragment key={ts._id}>
                                {idx > 0 && <Divider />}
                                <ListItem
                                    secondaryAction={
                                        toggling === ts._id
                                            ? <CircularProgress size={20} />
                                            : (
                                                <Switch
                                                    edge="end"
                                                    checked={isEnrolled(ts._id)}
                                                    onChange={() => handleToggle(ts)}
                                                />
                                            )
                                    }
                                >
                                    <ListItemText
                                        primary={ts.subject?.name || '—'}
                                        secondary={isEnrolled(ts._id) ? 'مسجّل' : 'غير مسجّل'}
                                    />
                                </ListItem>
                            </React.Fragment>
                        ))}
                    </List>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>إغلاق</Button>
            </DialogActions>
        </Dialog>
    );
};

export default EnrollmentManager;
