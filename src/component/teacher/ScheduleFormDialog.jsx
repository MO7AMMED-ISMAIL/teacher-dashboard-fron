// src/component/teacher/ScheduleFormDialog.jsx
import React, { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
    Dialog, DialogTitle, DialogContent, DialogActions,
    Button, TextField, Alert, Stack, CircularProgress,
    MenuItem, FormControlLabel, Switch,
} from '@mui/material';

import { createScheduleSchema, updateScheduleSchema } from '../../validation/scheduleSchema';
import teacherSubjectsApi from '../../api/services/teacherSubjectsApi';

export const DAY_NAMES_AR = [
    'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء',
    'الخميس', 'الجمعة', 'السبت',
];

const defaultValues = {
    teacherSubject: '',
    dayOfWeek: 0,
    startTime: '08:00',
    endTime: '09:00',
    isActive: true,
};

const ScheduleFormDialog = ({ open, mode, initialValues, onClose, onSubmit, submitError }) => {
    const isEdit = mode === 'edit';
    const schema = isEdit ? updateScheduleSchema : createScheduleSchema;

    const [tsOptions, setTsOptions]         = useState([]);
    const [loadingOptions, setLoadingOptions] = useState(false);

    const {
        register,
        handleSubmit,
        control,
        reset,
        formState: { errors, isSubmitting },
    } = useForm({ resolver: zodResolver(schema), defaultValues, mode: 'onBlur' });

    useEffect(() => {
        if (!open) return;
        let cancelled = false;
        setLoadingOptions(true);
        teacherSubjectsApi.list({ isActive: true, limit: 100 })
            .then((res) => { if (!cancelled) setTsOptions(res.data.data || []); })
            .catch(() => {})
            .finally(() => { if (!cancelled) setLoadingOptions(false); });
        return () => { cancelled = true; };
    }, [open]);

    useEffect(() => {
        if (!open) return;
        if (isEdit && initialValues) {
            reset({
                teacherSubject: initialValues.teacherSubject?._id || initialValues.teacherSubject || '',
                dayOfWeek:      initialValues.dayOfWeek ?? 0,
                startTime:      initialValues.startTime || '08:00',
                endTime:        initialValues.endTime || '09:00',
                isActive:       initialValues.isActive ?? true,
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
                <DialogTitle>{isEdit ? 'تعديل الحصة' : 'إضافة حصة'}</DialogTitle>

                <DialogContent dividers>
                    {submitError && <Alert severity="error" sx={{ mb: 2 }}>{submitError}</Alert>}

                    <Stack spacing={2} mt={1}>
                        <Controller
                            name="teacherSubject"
                            control={control}
                            render={({ field }) => (
                                <TextField
                                    select
                                    label="المادة"
                                    fullWidth
                                    {...field}
                                    error={Boolean(errors.teacherSubject)}
                                    helperText={errors.teacherSubject?.message}
                                    disabled={loadingOptions}
                                >
                                    {loadingOptions && <MenuItem value="" disabled>جاري التحميل...</MenuItem>}
                                    {tsOptions.map((ts) => (
                                        <MenuItem key={ts._id} value={ts._id}>
                                            {ts.subject?.name || '—'}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            )}
                        />

                        <Controller
                            name="dayOfWeek"
                            control={control}
                            render={({ field }) => (
                                <TextField
                                    select
                                    label="اليوم"
                                    fullWidth
                                    {...field}
                                    error={Boolean(errors.dayOfWeek)}
                                    helperText={errors.dayOfWeek?.message}
                                >
                                    {DAY_NAMES_AR.map((day, idx) => (
                                        <MenuItem key={idx} value={idx}>{day}</MenuItem>
                                    ))}
                                </TextField>
                            )}
                        />

                        <Stack direction="row" spacing={2}>
                            <TextField
                                label="من"
                                type="time"
                                fullWidth
                                {...register('startTime')}
                                error={Boolean(errors.startTime)}
                                helperText={errors.startTime?.message}
                                InputLabelProps={{ shrink: true }}
                            />
                            <TextField
                                label="إلى"
                                type="time"
                                fullWidth
                                {...register('endTime')}
                                error={Boolean(errors.endTime)}
                                helperText={errors.endTime?.message}
                                InputLabelProps={{ shrink: true }}
                            />
                        </Stack>

                        {isEdit && (
                            <Controller
                                name="isActive"
                                control={control}
                                render={({ field }) => (
                                    <FormControlLabel
                                        control={<Switch checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />}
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
                        {isSubmitting ? <CircularProgress size={22} /> : (isEdit ? 'حفظ' : 'إضافة')}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default ScheduleFormDialog;
