// src/component/admin/TeacherFormDialog.jsx
import React, { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
    Dialog, DialogTitle, DialogContent, DialogActions,
    Button, TextField, Alert, Stack, CircularProgress,
    FormControlLabel, Switch, Chip, Typography, Box,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';

import { createTeacherSchema, updateTeacherSchema } from '../../validation/teacherSchema';
import teacherSubjectsApi from '../../api/services/teacherSubjectsApi';

const defaultValues = {
    name: '',
    email: '',
    password: '',
    subject: '',
    phone: '',
    isActive: true,
};

const TeacherFormDialog = ({ open, mode, initialValues, onClose, onSubmit, submitError }) => {
    const isEdit = mode === 'edit';
    const schema = isEdit ? updateTeacherSchema : createTeacherSchema;
    const navigate = useNavigate();

    const [assignedSubjects, setAssignedSubjects] = useState([]);

    const {
        register,
        handleSubmit,
        control,
        reset,
        formState: { errors, isSubmitting },
    } = useForm({ resolver: zodResolver(schema), defaultValues, mode: 'onBlur' });

    // Load assigned subjects when editing
    useEffect(() => {
        if (!open || !isEdit || !initialValues?._id) return;
        let cancelled = false;
        teacherSubjectsApi.list({ teacher: initialValues._id, isActive: true, limit: 100 })
            .then((res) => { if (!cancelled) setAssignedSubjects(res.data.data || []); })
            .catch(() => {});
        return () => { cancelled = true; };
    }, [open, isEdit, initialValues?._id]);

    useEffect(() => {
        if (!open) return;
        if (isEdit && initialValues) {
            reset({
                name:     initialValues.full_name     || '',
                email:    initialValues.email    || '',
                password: '',
                subject:  initialValues.subject_specialization  || '',
                phone:    initialValues.phone    || '',
                isActive: initialValues.is_active ?? true,
            });
        } else {
            reset(defaultValues);
            setAssignedSubjects([]);
        }
    }, [open, isEdit, initialValues, reset]);

    const submit = async (values) => {
        console.log(values);
        const data = {
            full_name: values.name,
            email: values.email,
            password: values.password,
            subject_specialization: values.subject,
            phone: values.phone || null,
        }
        const payload = { ...data };
        if (isEdit && !payload.password) delete payload.password;
        if (!isEdit) delete payload.is_active;
        await onSubmit(payload);
    };

    return (
        <Dialog open={open} onClose={() => !isSubmitting && onClose()} fullWidth maxWidth="sm">
            <form onSubmit={handleSubmit(submit)} noValidate>
                <DialogTitle>{isEdit ? 'تعديل معلم' : 'إضافة معلم'}</DialogTitle>

                <DialogContent dividers>
                    {submitError && <Alert severity="error" sx={{ mb: 2 }}>{submitError}</Alert>}

                    <Stack spacing={2} mt={1}>
                        <TextField
                            label="الاسم"
                            fullWidth
                            {...register('name')}
                            error={Boolean(errors.name)}
                            helperText={errors.name?.message}
                        />

                        <TextField
                            label="البريد الإلكتروني"
                            type="email"
                            fullWidth
                            {...register('email')}
                            error={Boolean(errors.email)}
                            helperText={errors.email?.message}
                        />

                        <TextField
                            label={isEdit ? 'كلمة المرور الجديدة (اتركها فارغة للإبقاء على الحالية)' : 'كلمة المرور'}
                            type="password"
                            fullWidth
                            autoComplete="new-password"
                            {...register('password')}
                            error={Boolean(errors.password)}
                            helperText={errors.password?.message}
                        />

                        <TextField
                            label="التخصص"
                            fullWidth
                            {...register('subject')}
                            error={Boolean(errors.subject)}
                            helperText={errors.subject?.message}
                        />

                        <TextField
                            label="رقم الهاتف (اختياري)"
                            fullWidth
                            {...register('phone')}
                            error={Boolean(errors.phone)}
                            helperText={errors.phone?.message}
                        />

                        {isEdit && (
                            <Box>
                                <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
                                    المواد المكلّف بها
                                </Typography>
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 0.5 }}>
                                    {assignedSubjects.length === 0
                                        ? <Typography variant="body2" color="text.secondary">لا توجد مواد مكلّف بها</Typography>
                                        : assignedSubjects.map((ts) => (
                                            <Chip key={ts._id} label={ts.subject?.name || '—'} size="small" color="primary" variant="outlined" />
                                        ))
                                    }
                                </Box>
                                <Button
                                    size="small"
                                    variant="text"
                                    onClick={() => { onClose(); navigate(`/admin/assignments?teacher=${initialValues?._id}`); }}
                                >
                                    إدارة التكليفات في صفحة التكليفات ←
                                </Button>
                            </Box>
                        )}

                        {isEdit && (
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
                        )}
                    </Stack>
                </DialogContent>

                <DialogActions>
                    <Button onClick={onClose} disabled={isSubmitting}>إلغاء</Button>
                    <Button type="submit" variant="contained" disabled={isSubmitting}>
                        {isSubmitting ? <CircularProgress size={22} /> : (isEdit ? 'حفظ التغييرات' : 'إنشاء')}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default TeacherFormDialog;
