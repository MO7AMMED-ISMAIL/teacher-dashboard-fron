// src/pages/admin/AdminEnrollments.jsx
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
    Box, Typography, Chip, IconButton, Tooltip, Button, Stack, Alert,
    Dialog, DialogTitle, DialogContent, DialogActions, CircularProgress, Avatar,
} from '@mui/material';
import { Delete, Add } from '@mui/icons-material';

import enrollmentsApi from '../../api/services/enrollmentsApi';
import EnrollmentDialog from '../../component/admin/EnrollmentDialog';
import ReusableTable from '../../component/comman/Table';

const AdminEnrollments = () => {
    const [records, setRecords]         = useState([]);
    const [total, setTotal]             = useState(0);
    const [loading, setLoading]         = useState(true);
    const [fetchError, setFetchError]   = useState('');
    const [page, setPage]               = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    const [dialogOpen, setDialogOpen]   = useState(false);
    const [submitError, setSubmitError] = useState('');

    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting]         = useState(false);

    const fetchRecords = useCallback(async () => {
        setLoading(true);
        setFetchError('');
        try {
            const res = await enrollmentsApi.list({ page: page + 1, limit: rowsPerPage });
            setRecords(res.data.data || []);
            setTotal(res.data.pagination?.total ?? 0);
        } catch (err) {
            setFetchError(err.response?.data?.message || 'فشل تحميل التسجيلات');
        } finally {
            setLoading(false);
        }
    }, [page, rowsPerPage]);

    useEffect(() => { fetchRecords(); }, [fetchRecords]);

    const handleCreate = async (values) => {
        try {
            await enrollmentsApi.create(values);
            setSubmitError('');
            setDialogOpen(false);
            setPage(0);
            await fetchRecords();
        } catch (err) {
            setSubmitError(err.response?.data?.message || 'فشل إنشاء التسجيل');
            throw err;
        }
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        setDeleting(true);
        try {
            await enrollmentsApi.remove(deleteTarget._id);
            setDeleteTarget(null);
            await fetchRecords();
        } catch (err) {
            setFetchError(err.response?.data?.message || 'فشل حذف التسجيل');
            setDeleteTarget(null);
        } finally {
            setDeleting(false);
        }
    };

    const columns = useMemo(() => [
        {
            id: 'student', label: 'الطالب',
            render: (r) => (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {r.student?.fullName || '—'}
                    {r.student?.studentNumber && (
                        <Chip label={r.student.studentNumber} size="small" variant="outlined" color="primary" />
                    )}
                </Box>
            ),
        },
        {
            id: 'teacher', label: 'المعلم',
            render: (r) => (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Avatar sx={{ width: 28, height: 28, fontSize: 12, bgcolor: 'primary.light' }}>
                        {r.teacherSubject?.teacher?.name?.[0]?.toUpperCase() || '?'}
                    </Avatar>
                    {r.teacherSubject?.teacher?.name || '—'}
                </Box>
            ),
        },
        { id: 'subject', label: 'المادة', render: (r) => r.teacherSubject?.subject?.name || '—' },
        {
            id: 'status', label: 'الحالة',
            render: (r) => <Chip label={r.isActive ? 'نشط' : 'غير نشط'} color={r.isActive ? 'success' : 'default'} size="small" />,
        },
        {
            id: 'actions', label: 'الإجراءات',
            render: (r) => (
                <Tooltip title="حذف">
                    <IconButton size="small" color="error" onClick={() => setDeleteTarget(r)}>
                        <Delete fontSize="small" />
                    </IconButton>
                </Tooltip>
            ),
        },
    ], []);

    return (
        <Box>
            <Stack direction="row" alignItems="center" justifyContent="space-between" mb={3}>
                <Typography variant="h5" fontWeight={700}>إدارة التسجيلات</Typography>
                <Button variant="contained" startIcon={<Add />} onClick={() => { setSubmitError(''); setDialogOpen(true); }}>
                    إضافة تسجيل
                </Button>
            </Stack>

            {fetchError && <Alert severity="error" sx={{ mb: 2 }}>{fetchError}</Alert>}

            <ReusableTable
                columns={columns}
                data={records}
                loading={loading}
                emptyMessage='لا توجد تسجيلات.'
                serverPagination={{
                    page,
                    rowsPerPage,
                    total,
                    onPageChange:        (n) => setPage(n),
                    onRowsPerPageChange: (n) => { setRowsPerPage(n); setPage(0); },
                }}
            />

            <EnrollmentDialog
                open={dialogOpen}
                onClose={() => setDialogOpen(false)}
                onSubmit={handleCreate}
                submitError={submitError}
            />

            <Dialog open={Boolean(deleteTarget)} onClose={() => !deleting && setDeleteTarget(null)}>
                <DialogTitle>حذف التسجيل؟</DialogTitle>
                <DialogContent>
                    <Typography>
                        هل أنت متأكد من إلغاء تسجيل <b>{deleteTarget?.student?.fullName}</b> من مادة <b>{deleteTarget?.teacherSubject?.subject?.name}</b>؟
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteTarget(null)} disabled={deleting}>إلغاء</Button>
                    <Button onClick={handleDelete} color="error" variant="contained" disabled={deleting}>
                        {deleting ? <CircularProgress size={22} /> : 'حذف'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default AdminEnrollments;
