// src/pages/admin/AdminSubjects.jsx
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
    Box, Typography, Chip, IconButton, Tooltip, Button, Dialog, DialogTitle,
    DialogContent, DialogActions, CircularProgress, Alert, Stack,
} from '@mui/material';
import { Edit, Delete, Add } from '@mui/icons-material';

import subjectsApi from '../../api/services/subjectsApi';
import SubjectFormDialog from '../../component/admin/SubjectFormDialog';
import ReusableTable from '../../component/comman/Table';

const AdminSubjects = () => {
    // ── list state ───────────────────────────────────────────────────────────
    const [subjects, setSubjects]     = useState([]);
    const [total, setTotal]           = useState(0);
    const [loading, setLoading]       = useState(true);
    const [fetchError, setFetchError] = useState('');

    // ── server-side pagination state ─────────────────────────────────────────
    const [page, setPage]               = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    // ── dialog state ─────────────────────────────────────────────────────────
    const [dialogMode, setDialogMode]         = useState(null);
    const [editingSubject, setEditingSubject] = useState(null);
    const [submitError, setSubmitError]       = useState('');

    // ── delete state ─────────────────────────────────────────────────────────
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting]         = useState(false);

    const fetchSubjects = useCallback(async () => {
        setLoading(true);
        setFetchError('');
        try {
            const res = await subjectsApi.list({ page: page + 1, limit: rowsPerPage });
            setSubjects(res.data.data || []);
            setTotal(res.data.pagination?.total ?? 0);
        } catch (err) {
            setFetchError(err.response?.data?.message || 'Failed to load subjects');
        } finally {
            setLoading(false);
        }
    }, [page, rowsPerPage]);

    useEffect(() => { fetchSubjects(); }, [fetchSubjects]);

    // ── dialog handlers ──────────────────────────────────────────────────────
    const openCreate = () => {
        setEditingSubject(null);
        setSubmitError('');
        setDialogMode('create');
    };

    const openEdit = (subject) => {
        setEditingSubject(subject);
        setSubmitError('');
        setDialogMode('edit');
    };

    const closeDialog = () => setDialogMode(null);

    const handleFormSubmit = async (values) => {
        try {
            if (dialogMode === 'edit' && editingSubject) {
                await subjectsApi.update(editingSubject._id, values);
            } else {
                await subjectsApi.create(values);
                setPage(0);
            }
            setSubmitError('');
            setDialogMode(null);
            await fetchSubjects();
        } catch (err) {
            setSubmitError(err.response?.data?.message || 'Failed to save subject');
            throw err;
        }
    };

    // ── delete handler ───────────────────────────────────────────────────────
    const confirmDelete = async () => {
        if (!deleteTarget) return;
        setDeleting(true);
        try {
            await subjectsApi.remove(deleteTarget._id);
            setDeleteTarget(null);
            if (subjects.length === 1 && page > 0) setPage(page - 1);
            else await fetchSubjects();
        } catch (err) {
            setFetchError(err.response?.data?.message || 'Failed to delete subject');
            setDeleteTarget(null);
        } finally {
            setDeleting(false);
        }
    };

    // ── columns ──────────────────────────────────────────────────────────────
    const columns = useMemo(() => [
        { id: 'name', label: 'اسم المادة' },
        {
            id: 'description',
            label: 'الوصف',
            render: (s) => s.description
                ? (s.description.length > 50 ? s.description.slice(0, 50) + '…' : s.description)
                : '—',
        },
        {
            id: 'status',
            label: 'الحالة',
            render: (s) => (
                <Chip
                    label={s.isActive ? 'نشطة' : 'غير نشطة'}
                    color={s.isActive ? 'success' : 'default'}
                    size="small"
                />
            ),
        },
        {
            id: 'actions',
            label: 'الإجراءات',
            render: (s) => (
                <>
                    <Tooltip title="تعديل">
                        <IconButton size="small" color="primary" onClick={() => openEdit(s)}>
                            <Edit fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="إلغاء تفعيل">
                        <IconButton size="small" color="error" onClick={() => setDeleteTarget(s)}>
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
                <Typography variant="h5" fontWeight={700}>إدارة المواد الدراسية</Typography>
                <Button variant="contained" startIcon={<Add />} onClick={openCreate}>
                    إضافة مادة
                </Button>
            </Stack>

            {fetchError && <Alert severity="error" sx={{ mb: 2 }}>{fetchError}</Alert>}

            <ReusableTable
                columns={columns}
                data={subjects}
                loading={loading}
                emptyMessage='لا توجد مواد دراسية بعد. انقر على "إضافة مادة" لإنشاء واحدة.'
                serverPagination={{
                    page,
                    rowsPerPage,
                    total,
                    onPageChange:        (newPage) => setPage(newPage),
                    onRowsPerPageChange: (n)       => { setRowsPerPage(n); setPage(0); },
                }}
            />

            <SubjectFormDialog
                open={dialogMode !== null}
                mode={dialogMode}
                initialValues={editingSubject}
                onClose={closeDialog}
                onSubmit={handleFormSubmit}
                submitError={submitError}
            />

            {/* Delete confirmation */}
            <Dialog open={Boolean(deleteTarget)} onClose={() => !deleting && setDeleteTarget(null)}>
                <DialogTitle>إلغاء تفعيل المادة؟</DialogTitle>
                <DialogContent>
                    <Typography>
                        هل أنت متأكد من إلغاء تفعيل <b>{deleteTarget?.name}</b>؟ سيتم إخفاؤها من الجداول ولكن سيتم الحفاظ على البيانات التاريخية.
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteTarget(null)} disabled={deleting}>إلغاء</Button>
                    <Button onClick={confirmDelete} color="error" variant="contained" disabled={deleting}>
                        {deleting ? <CircularProgress size={22} /> : 'إلغاء التفعيل'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default AdminSubjects;
