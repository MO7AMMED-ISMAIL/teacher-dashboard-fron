// src/component/admin/EnrollmentDialog.jsx
import React, { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
    Dialog, DialogTitle, DialogContent, DialogActions,
    Button, Alert, Stack, CircularProgress, Autocomplete, TextField,
} from '@mui/material';

import { createEnrollmentSchema } from '../../validation/enrollmentSchema';
import studentsApi       from '../../api/services/studentsApi';
import teacherSubjectsApi from '../../api/services/teacherSubjectsApi';

const defaultValues = { student: '', teacherSubject: '' };

const EnrollmentDialog = ({ open, onClose, onSubmit, submitError }) => {
    const [students, setStudents]         = useState([]);
    const [tsOptions, setTsOptions]       = useState([]);
    const [loadingData, setLoadingData]   = useState(false);

    const {
        handleSubmit,
        control,
        reset,
        formState: { errors, isSubmitting },
    } = useForm({ resolver: zodResolver(createEnrollmentSchema), defaultValues, mode: 'onBlur' });

    useEffect(() => {
        if (!open) return;
        let cancelled = false;
        setLoadingData(true);
        Promise.all([
            studentsApi.list({ limit: 500, isActive: true }),
            teacherSubjectsApi.list({ limit: 500, isActive: true }),
        ]).then(([sRes, tsRes]) => {
            if (cancelled) return;
            setStudents(sRes.data.data || []);
            setTsOptions(tsRes.data.data || []);
        }).catch(() => {}).finally(() => { if (!cancelled) setLoadingData(false); });
        return () => { cancelled = true; };
    }, [open]);

    useEffect(() => {
        if (open) reset(defaultValues);
    }, [open, reset]);

    const submit = async (values) => {
        await onSubmit(values);
    };

    return (
        <Dialog open={open} onClose={() => !isSubmitting && onClose()} fullWidth maxWidth="sm">
            <form onSubmit={handleSubmit(submit)} noValidate>
                <DialogTitle>إضافة تسجيل</DialogTitle>
                <DialogContent dividers>
                    {submitError && <Alert severity="error" sx={{ mb: 2 }}>{submitError}</Alert>}
                    <Stack spacing={2} mt={1}>
                        <Controller
                            name="student"
                            control={control}
                            render={({ field }) => (
                                <Autocomplete
                                    options={students}
                                    loading={loadingData}
                                    getOptionLabel={(opt) => opt.fullName ? `${opt.fullName} (${opt.studentNumber})` : ''}
                                    isOptionEqualToValue={(opt, val) => opt._id === (val._id || val)}
                                    value={students.find(s => s._id === field.value) || null}
                                    onChange={(_, newVal) => field.onChange(newVal?._id || '')}
                                    renderInput={(params) => (
                                        <TextField
                                            {...params}
                                            label="الطالب"
                                            error={Boolean(errors.student)}
                                            helperText={errors.student?.message}
                                        />
                                    )}
                                />
                            )}
                        />
                        <Controller
                            name="teacherSubject"
                            control={control}
                            render={({ field }) => (
                                <Autocomplete
                                    options={tsOptions}
                                    loading={loadingData}
                                    getOptionLabel={(opt) => opt.teacher && opt.subject
                                        ? `${opt.teacher.name} ← ${opt.subject.name}`
                                        : ''}
                                    isOptionEqualToValue={(opt, val) => opt._id === (val._id || val)}
                                    value={tsOptions.find(t => t._id === field.value) || null}
                                    onChange={(_, newVal) => field.onChange(newVal?._id || '')}
                                    renderInput={(params) => (
                                        <TextField
                                            {...params}
                                            label="المعلم / المادة"
                                            error={Boolean(errors.teacherSubject)}
                                            helperText={errors.teacherSubject?.message}
                                        />
                                    )}
                                />
                            )}
                        />
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose} disabled={isSubmitting}>إلغاء</Button>
                    <Button type="submit" variant="contained" disabled={isSubmitting}>
                        {isSubmitting ? <CircularProgress size={22} /> : 'إضافة'}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default EnrollmentDialog;
