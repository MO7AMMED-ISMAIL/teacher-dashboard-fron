// src/pages/teacher/TeacherSchedule.jsx
import React, { useEffect, useState, useCallback } from 'react';
import {
    Box, Typography, Card, CardContent, Grid, Stack, useTheme, Button,
    IconButton, Tooltip, CircularProgress, Alert, Snackbar, Dialog,
    DialogTitle, DialogContent, DialogActions,
} from '@mui/material';
import { AccessTime, Add, Edit, Delete } from '@mui/icons-material';

import schedulesApi from '../../api/services/schedulesApi';
import ScheduleFormDialog, { DAY_NAMES_AR } from '../../component/teacher/ScheduleFormDialog';

const ACCENT_COLORS = ['blue', 'teal', 'amber', 'purple', 'rose', 'emerald'];

const colorForSubject = (subjectId, theme) => {
    // hash by subject _id so same subject = same color regardless of teacher
    const id = subjectId || '';
    if (!id) return theme.palette.primary.main;
    let hash = 0;
    for (let i = 0; i < id.length; i++) hash = id.charCodeAt(i) + ((hash << 5) - hash);
    const key = ACCENT_COLORS[Math.abs(hash) % ACCENT_COLORS.length];
    return theme.palette.accents?.[key] || theme.palette.primary.main;
};

const TeacherSchedule = () => {
    const theme = useTheme();

    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [fetchError, setFetchError] = useState('');

    const [dialogMode, setDialogMode] = useState(null);
    const [editingSchedule, setEditingSchedule] = useState(null);
    const [submitError, setSubmitError] = useState('');

    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const [warningMessage, setWarningMessage] = useState('');

    const fetchSchedules = useCallback(async () => {
        setLoading(true);
        setFetchError('');
        try {
            const res = await schedulesApi.list();
            setSchedules(res.data.data || []);
        } catch (err) {
            setFetchError(err.response?.data?.message || 'فشل تحميل الجدول');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchSchedules(); }, [fetchSchedules]);

    const openCreate = () => {
        setEditingSchedule(null);
        setSubmitError('');
        setDialogMode('create');
    };

    const openEdit = (s) => {
        setEditingSchedule(s);
        setSubmitError('');
        setDialogMode('edit');
    };

    const closeDialog = () => setDialogMode(null);

    const handleFormSubmit = async (values) => {
        try {
            const res = dialogMode === 'edit' && editingSchedule
                ? await schedulesApi.update(editingSchedule._id, values)
                : await schedulesApi.create(values);

            const warnings = res.data.warnings;
            if (warnings && warnings.length > 0) {
                setWarningMessage(`تنبيه: تعارض في الوقت — ${warnings[0]}`);
            }

            setSubmitError('');
            setDialogMode(null);
            await fetchSchedules();
        } catch (err) {
            setSubmitError(err.response?.data?.message || 'فشل حفظ الحصة');
            throw err;
        }
    };

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        setDeleting(true);
        try {
            await schedulesApi.remove(deleteTarget._id);
            setDeleteTarget(null);
            await fetchSchedules();
        } catch (err) {
            setFetchError(err.response?.data?.message || 'فشل حذف الحصة');
            setDeleteTarget(null);
        } finally {
            setDeleting(false);
        }
    };

    // Group schedules by day
    const byDay = DAY_NAMES_AR.map((_, idx) => schedules.filter(s => s.dayOfWeek === idx));

    return (
        <Box>
            <Stack direction="row" alignItems="center" justifyContent="space-between" mb={3} flexWrap="wrap" gap={2}>
                <Typography variant="h5" fontWeight={700}>الجدول الأسبوعي</Typography>
                <Button variant="contained" startIcon={<Add />} onClick={openCreate}>
                    إضافة حصة
                </Button>
            </Stack>

            {fetchError && <Alert severity="error" sx={{ mb: 2 }}>{fetchError}</Alert>}

            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                    <CircularProgress />
                </Box>
            ) : (
                <Grid container spacing={2}>
                    {DAY_NAMES_AR.map((dayName, dayIdx) => (
                        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={dayIdx}>
                            <Card sx={{ height: '100%' }}>
                                <CardContent>
                                    <Typography variant="subtitle1" fontWeight={700} color="primary.main" mb={1.5}>
                                        {dayName}
                                    </Typography>
                                    {byDay[dayIdx].length === 0 ? (
                                        <Typography variant="body2" color="text.secondary">لا توجد حصص</Typography>
                                    ) : (
                                        <Stack spacing={1}>
                                            {byDay[dayIdx].map((slot) => {
                                                const subjectId = slot.teacherSubject?.subject?._id || slot.teacherSubject?.subject;
                                                const color = colorForSubject(subjectId?.toString(), theme);
                                                return (
                                                    <Box
                                                        key={slot._id}
                                                        sx={{
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: 1,
                                                            p: 1,
                                                            borderRadius: 2,
                                                            bgcolor: 'background.neutral',
                                                        }}
                                                    >
                                                        <Box sx={{ width: 4, height: 40, borderRadius: 2, bgcolor: color }} />
                                                        <Box sx={{ flexGrow: 1 }}>
                                                            <Typography variant="body2" fontWeight={600}>
                                                                {slot.teacherSubject?.subject?.name || '—'}
                                                            </Typography>
                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                                <AccessTime sx={{ fontSize: 12, color: 'text.secondary' }} />
                                                                <Typography variant="caption" color="text.secondary">
                                                                    {slot.startTime} - {slot.endTime}
                                                                </Typography>
                                                            </Box>
                                                        </Box>
                                                        <Stack direction="row">
                                                            <Tooltip title="تعديل">
                                                                <IconButton size="small" onClick={() => openEdit(slot)}>
                                                                    <Edit fontSize="small" />
                                                                </IconButton>
                                                            </Tooltip>
                                                            <Tooltip title="حذف">
                                                                <IconButton size="small" color="error" onClick={() => setDeleteTarget(slot)}>
                                                                    <Delete fontSize="small" />
                                                                </IconButton>
                                                            </Tooltip>
                                                        </Stack>
                                                    </Box>
                                                );
                                            })}
                                        </Stack>
                                    )}
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}

            <ScheduleFormDialog
                open={dialogMode !== null}
                mode={dialogMode}
                initialValues={editingSchedule}
                onClose={closeDialog}
                onSubmit={handleFormSubmit}
                submitError={submitError}
            />

            <Dialog open={Boolean(deleteTarget)} onClose={() => !deleting && setDeleteTarget(null)}>
                <DialogTitle>حذف الحصة؟</DialogTitle>
                <DialogContent>
                    <Typography>
                        هل أنت متأكد من حذف حصة <b>{deleteTarget?.teacherSubject?.subject?.name || '—'}</b> ({deleteTarget?.startTime} - {deleteTarget?.endTime})؟
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteTarget(null)} disabled={deleting}>إلغاء</Button>
                    <Button onClick={confirmDelete} color="error" variant="contained" disabled={deleting}>
                        {deleting ? <CircularProgress size={22} /> : 'حذف'}
                    </Button>
                </DialogActions>
            </Dialog>

            <Snackbar
                open={Boolean(warningMessage)}
                autoHideDuration={6000}
                onClose={() => setWarningMessage('')}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
                <Alert severity="warning" onClose={() => setWarningMessage('')} sx={{ width: '100%' }}>
                    {warningMessage}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default TeacherSchedule;
