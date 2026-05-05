// src/component/admin/AssignmentDialog.jsx
import React, { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
    Dialog, DialogTitle, DialogContent, DialogActions,
    Button, TextField, Alert, Stack, CircularProgress,
    FormControlLabel, Switch, MenuItem, Typography,
} from '@mui/material';

import { createTeacherSubjectSchema, updateTeacherSubjectSchema } from '../../validation/teacherSubjectSchema';
import teachersApi from '../../api/services/teachersApi';
import subjectsApi from '../../api/services/subjectsApi';

const defaultValues = { teacher: '', subject: '', isActive: true };

const AssignmentDialog = ({ open, mode, initialValues, onClose, onSubmit, submitError }) => {
    const isEdit = mode === 'edit';
    const schema = isEdit ? updateTeacherSubjectSchema : createTeacherSubjectSchema;

    const [teachers, setTeachers] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [loadingOptions, setLoadingOptions] = useState(false);

    const {
        // register,
        handleSubmit,
        control,
        reset,
        formState: { errors, isSubmitting },
    } = useForm({ resolver: zodResolver(schema), defaultValues, mode: 'onBlur' });

    useEffect(() => {
        if (!open || isEdit) return;
        let cancelled = false;
        setLoadingOptions(true);
        Promise.all([
            teachersApi.list({ limit: 200, isActive: true }),
            subjectsApi.list({ limit: 200, isActive: true }),
        ]).then(([tRes, sRes]) => {
            if (cancelled) return;
            setTeachers(tRes.data.data || []);
            setSubjects(sRes.data.data || []);
        }).catch(() => {}).finally(() => { if (!cancelled) setLoadingOptions(false); });
        return () => { cancelled = true; };
    }, [open, isEdit]);

    useEffect(() => {
        if (!open) return;
        if (isEdit && initialValues) {
            reset({ isActive: initialValues.isActive ?? true });
        } else {
            reset(defaultValues);
        }
    }, [open, isEdit, initialValues, reset]);

    const submit = async (values) => {
        await onSubmit(values);
    };

    return (
        <Dialog open={open} onClose={() => !isSubmitting && onClose()} fullWidth maxWidth="sm">
            <form onSubmit={handleSubmit(submit)} noValidate>
                <DialogTitle>{isEdit ? 'تعديل التكليف' : 'إضافة تكليف'}</DialogTitle>

                <DialogContent dividers>
                    {submitError && <Alert severity="error" sx={{ mb: 2 }}>{submitError}</Alert>}

                    <Stack spacing={2} mt={1}>
                        {isEdit ? (
                            <>
                                <Typography variant="body2" color="text.secondary">
                                    المعلم: <b>{initialValues?.teacher?.name || '—'}</b>
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    المادة: <b>{initialValues?.subject?.name || '—'}</b>
                                </Typography>
                                <Controller
                                    name="isActive"
                                    control={control}
                                    render={({ field }) => (
                                        <FormControlLabel
                                            control={
                                                <Switch
                                                    checked={field.value}
                                                    onChange={(e) => field.onChange(e.target.checked)}
                                                />
                                            }
                                            label={field.value ? 'نشط' : 'غير نشط'}
                                        />
                                    )}
                                />
                            </>
                        ) : (
                            <>
                                <Controller
                                    name="teacher"
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            select
                                            label="المعلم"
                                            fullWidth
                                            {...field}
                                            error={Boolean(errors.teacher)}
                                            helperText={errors.teacher?.message}
                                            disabled={loadingOptions}
                                        >
                                            {loadingOptions && <MenuItem value="" disabled>جار التحميل...</MenuItem>}
                                            {teachers.map((t) => (
                                                <MenuItem key={t._id} value={t._id}>{t.name}</MenuItem>
                                            ))}
                                        </TextField>
                                    )}
                                />
                                <Controller
                                    name="subject"
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            select
                                            label="المادة"
                                            fullWidth
                                            {...field}
                                            error={Boolean(errors.subject)}
                                            helperText={errors.subject?.message}
                                            disabled={loadingOptions}
                                        >
                                            {loadingOptions && <MenuItem value="" disabled>جار التحميل...</MenuItem>}
                                            {subjects.map((s) => (
                                                <MenuItem key={s._id} value={s._id}>{s.name}</MenuItem>
                                            ))}
                                        </TextField>
                                    )}
                                />
                            </>
                        )}
                    </Stack>
                </DialogContent>

                <DialogActions>
                    <Button onClick={onClose} disabled={isSubmitting}>إلغاء</Button>
                    <Button type="submit" variant="contained" disabled={isSubmitting}>
                        {isSubmitting ? <CircularProgress size={22} /> : (isEdit ? 'حفظ التغييرات' : 'إضافة')}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default AssignmentDialog;
