// src/pages/admin/AdminTeachers.jsx
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
    Box, Typography, Avatar, Chip, IconButton, Tooltip, Button, Dialog, DialogTitle,
    DialogContent, DialogActions, CircularProgress, Alert, Stack,
} from '@mui/material';
import { Edit, Delete, Add } from '@mui/icons-material';

import teachersApi from '../../api/services/teachersApi';
import TeacherFormDialog from '../../component/admin/TeacherFormDialog';
import ReusableTable from '../../component/comman/Table';

const AdminTeachers = () => {
    // ── list state ───────────────────────────────────────────────────────────
    const [teachers, setTeachers]     = useState([]);
    const [total, setTotal]           = useState(0);
    const [loading, setLoading]       = useState(true);
    const [fetchError, setFetchError] = useState('');

    // ── server-side pagination state ─────────────────────────────────────────
    const [page, setPage]             = useState(0);       // 0-based for the table
    const [rowsPerPage, setRowsPerPage] = useState(10);

    // ── dialog state ─────────────────────────────────────────────────────────
    const [dialogMode, setDialogMode]         = useState(null); // null | 'create' | 'edit'
    const [editingTeacher, setEditingTeacher] = useState(null);
    const [submitError, setSubmitError]       = useState('');

    // ── delete state ─────────────────────────────────────────────────────────
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting]         = useState(false);

    const fetchTeachers = useCallback(async () => {
        setLoading(true);
        setFetchError('');
        try {
            const res = await teachersApi.list({ page: page + 1, limit: rowsPerPage });
            setTeachers(res.data.data || []);
            setTotal(res.data.pagination?.total ?? 0);
        } catch (err) {
            setFetchError(err.response?.data?.message || 'فشل تحميل قائمة المعلمين');
        } finally {
            setLoading(false);
        }
    }, [page, rowsPerPage]);

    useEffect(() => { fetchTeachers(); }, [fetchTeachers]);

    // ── dialog handlers ──────────────────────────────────────────────────────
    const openCreate = () => {
        setEditingTeacher(null);
        setSubmitError('');
        setDialogMode('create');
    };

    const openEdit = (teacher) => {
        setEditingTeacher(teacher);
        setSubmitError('');
        setDialogMode('edit');
    };

    const closeDialog = () => setDialogMode(null);

    const handleFormSubmit = async (values) => {
        try {
            if (dialogMode === 'edit' && editingTeacher) {
                await teachersApi.update(editingTeacher.id, values);
            } else {
                await teachersApi.create(values);
                setPage(0);
            }
            setSubmitError('');
            setDialogMode(null);
            await fetchTeachers();
        } catch (err) {
            setSubmitError(err.response?.data?.message || 'فشل حفظ بيانات المعلم');
        }
    };

    // ── delete handler ───────────────────────────────────────────────────────
    const confirmDelete = async () => {
        if (!deleteTarget) return;
        setDeleting(true);
        try {
            await teachersApi.remove(deleteTarget.id);
            setDeleteTarget(null);
            // If we just deleted the last record on this page, step back
            if (teachers.length === 1 && page > 0) setPage(page - 1);
            else await fetchTeachers();
        } catch (err) {
            setFetchError(err.response?.data?.message || 'فشل حذف المعلم');
            setDeleteTarget(null);
        } finally {
            setDeleting(false);
        }
    };

    // ── columns for the reusable table ───────────────────────────────────────
    const columns = useMemo(() => [
        {
            id: 'name',
            label: 'المعلم',
            render: (t) => (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Avatar
                        sx={{
                            bgcolor: 'primary.light',
                            color: 'primary.contrastText',
                            width: 36, height: 36, fontSize: 14,
                        }}
                    >
                        {t.full_name?.[0]?.toUpperCase()}
                    </Avatar>
                    {t.full_name}
                </Box>
            ),
        },
        { id: 'email',   label: 'البريد الإلكتروني' },
        { id: 'subject', label: 'المادة', render: (t) => t.subject_specialization || '—' },
        { id: 'phone',   label: 'الهاتف',   render: (t) => t.phone   || '—' },
        {
            id: 'status',
            label: 'الحالة',
            render: (t) => (
                <Chip
                    label={t.is_active ? 'نشط' : 'غير نشط'}
                    color={t.is_active ? 'success' : 'default'}
                    size="small"
                />
            ),
        },
        {
            id: 'actions',
            label: 'الإجراءات',
            render: (t) => (
                <>
                    <Tooltip title="تعديل">
                        <IconButton size="small" color="primary" onClick={() => openEdit(t)}>
                            <Edit fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="حذف">
                        <IconButton size="small" color="error" onClick={() => setDeleteTarget(t)}>
                            <Delete fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </>
            ),
        },
    ], []);

    return (
        <Box>
            <Stack direction="row" alignItems="center" justifyContent="space-between" mb={3}>
                <Typography variant="h5" fontWeight={700}>إدارة المعلمين</Typography>
                <Button variant="contained" startIcon={<Add />} onClick={openCreate}>
                    إضافة معلم
                </Button>
            </Stack>

            {fetchError && <Alert severity="error" sx={{ mb: 2 }}>{fetchError}</Alert>}

            <ReusableTable
                columns={columns}
                data={teachers}
                loading={loading}
                emptyMessage='لا يوجد معلمون حالياً. انقر "إضافة معلم" للبدء.'
                serverPagination={{
                    page,
                    rowsPerPage,
                    total,
                    onPageChange:        (newPage) => setPage(newPage),
                    onRowsPerPageChange: (n)       => { setRowsPerPage(n); setPage(0); },
                }}
            />

            <TeacherFormDialog
                open={dialogMode !== null}
                mode={dialogMode}
                initialValues={editingTeacher}
                onClose={closeDialog}
                onSubmit={handleFormSubmit}
                submitError={submitError}
            />

            {/* Delete confirmation */}
            <Dialog open={Boolean(deleteTarget)} onClose={() => !deleting && setDeleteTarget(null)}>
                <DialogTitle>حذف المعلم؟</DialogTitle>
                <DialogContent>
                    <Typography>
                        هل أنت متأكد من حذف <b>{deleteTarget?.name}</b>؟ لا يمكن التراجع عن هذا الإجراء.
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteTarget(null)} disabled={deleting}>إلغاء</Button>
                    <Button onClick={confirmDelete} color="error" variant="contained" disabled={deleting}>
                        {deleting ? <CircularProgress size={22} /> : 'حذف'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default AdminTeachers;
