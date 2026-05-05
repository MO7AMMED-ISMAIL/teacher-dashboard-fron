// src/component/admin/SubjectFormDialog.jsx
import React, { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
    Dialog, DialogTitle, DialogContent, DialogActions,
    Button, TextField, Alert, Stack, CircularProgress,
    FormControlLabel, Switch,
} from '@mui/material';

import { createSubjectSchema, updateSubjectSchema } from '../../validation/subjectSchema';

const defaultValues = {
    name: '',
    description: '',
    isActive: true,
};

const SubjectFormDialog = ({ open, mode, initialValues, onClose, onSubmit, submitError }) => {
    const isEdit = mode === 'edit';
    const schema = isEdit ? updateSubjectSchema : createSubjectSchema;

    const {
        register,
        handleSubmit,
        control,
        reset,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(schema),
        defaultValues,
        mode: 'onBlur',
    });

    useEffect(() => {
        if (!open) return;
        if (isEdit && initialValues) {
            reset({
                name:        initialValues.name || '',
                description: initialValues.description || '',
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
        <Dialog
            open={open}
            onClose={() => !isSubmitting && onClose()}
            fullWidth
            maxWidth="sm"
        >
            <form onSubmit={handleSubmit(submit)} noValidate>
                <DialogTitle>{isEdit ? 'تعديل المادة' : 'إضافة مادة'}</DialogTitle>

                <DialogContent dividers>
                    {submitError && (
                        <Alert severity="error" sx={{ mb: 2 }}>{submitError}</Alert>
                    )}

                    <Stack spacing={2} mt={1}>
                        <TextField
                            label="اسم المادة"
                            fullWidth
                            {...register('name')}
                            error={Boolean(errors.name)}
                            helperText={errors.name?.message}
                        />

                        <TextField
                            label="الوصف (اختياري)"
                            fullWidth
                            multiline
                            rows={3}
                            {...register('description')}
                            error={Boolean(errors.description)}
                            helperText={errors.description?.message}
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
                                        label={field.value ? 'نشطة' : 'غير نشطة'}
                                    />
                                )}
                            />
                        )}
                    </Stack>
                </DialogContent>

                <DialogActions>
                    <Button onClick={onClose} disabled={isSubmitting}>إلغاء</Button>
                    <Button type="submit" variant="contained" disabled={isSubmitting}>
                        {isSubmitting
                            ? <CircularProgress size={22} />
                            : (isEdit ? 'حفظ التغييرات' : 'إنشاء')}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default SubjectFormDialog;
