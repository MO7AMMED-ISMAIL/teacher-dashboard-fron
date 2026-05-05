// src/component/teacher/StudentFormDialog.jsx
import React, { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
    Dialog, DialogTitle, DialogContent, DialogActions,
    Button, TextField, Alert, Stack, CircularProgress,
    FormControlLabel, Switch,
} from '@mui/material';

import { createStudentSchema, updateStudentSchema } from '../../validation/studentSchema';

const defaultValues = {
    fullName: '',
    address: '',
    phone: '',
    parentPhone: '',
    notes: '',
    isActive: true,
};

const StudentFormDialog = ({ open, mode, initialValues, onClose, onSubmit, submitError }) => {
    const isEdit = mode === 'edit';
    const schema = isEdit ? updateStudentSchema : createStudentSchema;

    const {
        register,
        handleSubmit,
        control,
        reset,
        formState: { errors, isSubmitting },
    } = useForm({ resolver: zodResolver(schema), defaultValues, mode: 'onBlur' });

    useEffect(() => {
        if (!open) return;
        if (isEdit && initialValues) {
            reset({
                fullName:    initialValues.fullName    || '',
                address:     initialValues.address     || '',
                phone:       initialValues.phone       || '',
                parentPhone: initialValues.parentPhone || '',
                notes:       initialValues.notes       || '',
                isActive:    initialValues.isActive ?? true,
            });
        } else {
            reset(defaultValues);
        }
    }, [open, isEdit, initialValues, reset]);

    const submit = async (values) => {
        const payload = { ...values };
        if (!isEdit) delete payload.isActive;
        await onSubmit(payload);
    };

    return (
        <Dialog open={open} onClose={() => !isSubmitting && onClose()} fullWidth maxWidth="sm">
            <form onSubmit={handleSubmit(submit)} noValidate>
                <DialogTitle>{isEdit ? 'تعديل بيانات الطالب' : 'إضافة طالب جديد'}</DialogTitle>

                <DialogContent dividers>
                    {submitError && <Alert severity="error" sx={{ mb: 2 }}>{submitError}</Alert>}

                    <Stack spacing={2} mt={1}>
                        <TextField
                            label="الاسم الكامل"
                            fullWidth
                            {...register('fullName')}
                            error={Boolean(errors.fullName)}
                            helperText={errors.fullName?.message}
                        />
                        <TextField
                            label="العنوان"
                            fullWidth
                            {...register('address')}
                            error={Boolean(errors.address)}
                            helperText={errors.address?.message}
                        />
                        <TextField
                            label="رقم هاتف الطالب"
                            fullWidth
                            {...register('phone')}
                            error={Boolean(errors.phone)}
                            helperText={errors.phone?.message}
                        />
                        <TextField
                            label="رقم هاتف ولي الأمر"
                            fullWidth
                            {...register('parentPhone')}
                            error={Boolean(errors.parentPhone)}
                            helperText={errors.parentPhone?.message}
                        />
                        <TextField
                            label="ملاحظات"
                            fullWidth
                            multiline
                            rows={3}
                            {...register('notes')}
                            error={Boolean(errors.notes)}
                            helperText={errors.notes?.message}
                        />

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
                        {isSubmitting ? <CircularProgress size={22} /> : (isEdit ? 'حفظ التعديلات' : 'إضافة')}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default StudentFormDialog;
