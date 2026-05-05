// src/pages/admin/AdminAssignments.jsx
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
    Box, Typography, Chip, IconButton, Tooltip, Button, Stack, Alert,
    Dialog, DialogTitle, DialogContent, DialogActions, CircularProgress, Tabs, Tab,
} from '@mui/material';
import { Edit, Delete, Add } from '@mui/icons-material';

import teacherSubjectsApi from '../../api/services/teacherSubjectsApi';
import AssignmentDialog from '../../component/admin/AssignmentDialog';
import ReusableTable from '../../component/comman/Table';

const AdminAssignments = () => {
    const [tab, setTab] = useState(0);
    const [records, setRecords] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [fetchError, setFetchError] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    const [dialogMode, setDialogMode] = useState(null);
    const [editingRecord, setEditingRecord] = useState(null);
    const [submitError, setSubmitError] = useState('');

    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [deactivateTarget, setDeactivateTarget] = useState(null);

    const fetchRecords = useCallback(async () => {
        setLoading(true);
        setFetchError('');
        try {
            const res = await teacherSubjectsApi.list({ page: page + 1, limit: rowsPerPage });
            setRecords(res.data.data || []);
            setTotal(res.data.pagination?.total ?? 0);
        } catch (err) {
            setFetchError(err.response?.data?.message || 'فشل تحميل التكليفات');
        } finally {
            setLoading(false);
        }
    }, [page, rowsPerPage]);

    useEffect(() => { fetchRecords(); }, [fetchRecords]);

    const openCreate = () => { setEditingRecord(null); setSubmitError(''); setDialogMode('create'); };
    const openEdit   = (r) => { setEditingRecord(r); setSubmitError(''); setDialogMode('edit'); };
    const closeDialog = () => setDialogMode(null);

    const handleFormSubmit = async (values) => {
        try {
            if (dialogMode === 'edit' && editingRecord) {
                await teacherSubjectsApi.update(editingRecord._id, values);
            } else {
                await teacherSubjectsApi.create(values);
                setPage(0);
            }
            setSubmitError('');
            setDialogMode(null);
            await fetchRecords();
        } catch (err) {
            setSubmitError(err.response?.data?.message || 'فشل حفظ التكليف');
            throw err;
        }
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        setDeleting(true);
        try {
            await teacherSubjectsApi.remove(deleteTarget._id);
            setDeleteTarget(null);
            await fetchRecords();
        } catch (err) {
            const res = err.response?.data;
            if (err.response?.status === 409 && res?.dependents) {
                setDeleteTarget(null);
                setDeactivateTarget({ record: deleteTarget, dependents: res.dependents });
            } else {
                setFetchError(res?.message || 'فشل الحذف');
                setDeleteTarget(null);
            }
        } finally {
            setDeleting(false);
        }
    };

    const handleDeactivate = async () => {
        if (!deactivateTarget) return;
        try {
            await teacherSubjectsApi.update(deactivateTarget.record._id, { isActive: false });
            setDeactivateTarget(null);
            await fetchRecords();
        } catch (err) {
            setFetchError(err.response?.data?.message || 'فشل إلغاء التفعيل');
            setDeactivateTarget(null);
        }
    };

    const columns = useMemo(() => {
        const base = tab === 0
            ? [
                { id: 'teacher', label: 'المعلم', render: (r) => r.teacher?.name || '—' },
                { id: 'subject', label: 'المادة', render: (r) => r.subject?.name || '—' },
            ]
            : [
                { id: 'subject', label: 'المادة', render: (r) => r.subject?.name || '—' },
                { id: 'teacher', label: 'المعلم', render: (r) => r.teacher?.name || '—' },
            ];
        return [
            ...base,
            {
                id: 'status', label: 'الحالة',
                render: (r) => (
                    <Chip label={r.isActive ? 'نشط' : 'غير نشط'} color={r.isActive ? 'success' : 'default'} size="small" />
                ),
            },
            {
                id: 'actions', label: 'الإجراءات',
                render: (r) => (
                    <>
                        <Tooltip title="تعديل">
                            <IconButton size="small" color="primary" onClick={() => openEdit(r)}>
                                <Edit fontSize="small" />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="حذف">
                            <IconButton size="small" color="error" onClick={() => setDeleteTarget(r)}>
                                <Delete fontSize="small" />
                            </IconButton>
                        </Tooltip>
                    </>
                ),
            },
        ];
    }, [tab]);

    return (
        <Box>
            <Stack direction="row" alignItems="center" justifyContent="space-between" mb={3}>
                <Typography variant="h5" fontWeight={700}>تكليفات المواد</Typography>
                <Button variant="contained" startIcon={<Add />} onClick={openCreate}>
                    إضافة تكليف
                </Button>
            </Stack>

            <Tabs value={tab} onChange={(_, v) => { setTab(v); setPage(0); }} sx={{ mb: 2 }}>
                <Tab label="حسب المعلم" />
                <Tab label="حسب المادة" />
            </Tabs>

            {fetchError && <Alert severity="error" sx={{ mb: 2 }}>{fetchError}</Alert>}

            <ReusableTable
                columns={columns}
                data={records}
                loading={loading}
                emptyMessage='لا توجد تكليفات. انقر "إضافة تكليف" للبدء.'
                serverPagination={{
                    page,
                    rowsPerPage,
                    total,
                    onPageChange:        (n) => setPage(n),
                    onRowsPerPageChange: (n) => { setRowsPerPage(n); setPage(0); },
                }}
            />

            <AssignmentDialog
                open={dialogMode !== null}
                mode={dialogMode}
                initialValues={editingRecord}
                onClose={closeDialog}
                onSubmit={handleFormSubmit}
                submitError={submitError}
            />

            {/* Delete confirmation */}
            <Dialog open={Boolean(deleteTarget)} onClose={() => !deleting && setDeleteTarget(null)}>
                <DialogTitle>حذف التكليف؟</DialogTitle>
                <DialogContent>
                    <Typography>
                        هل أنت متأكد من حذف تكليف <b>{deleteTarget?.teacher?.name}</b> بمادة <b>{deleteTarget?.subject?.name}</b>؟
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteTarget(null)} disabled={deleting}>إلغاء</Button>
                    <Button onClick={handleDelete} color="error" variant="contained" disabled={deleting}>
                        {deleting ? <CircularProgress size={22} /> : 'حذف'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Deactivate fallback (when delete blocked by dependents) */}
            <Dialog open={Boolean(deactivateTarget)} onClose={() => setDeactivateTarget(null)}>
                <DialogTitle>لا يمكن الحذف</DialogTitle>
                <DialogContent>
                    <Typography gutterBottom>
                        يرتبط هذا التكليف بسجلات أخرى:
                        {deactivateTarget?.dependents && (
                            <Box component="ul" sx={{ mt: 1, mb: 0 }}>
                                {deactivateTarget.dependents.schedules > 0 && <li>{deactivateTarget.dependents.schedules} جدول</li>}
                                {deactivateTarget.dependents.attendance > 0 && <li>{deactivateTarget.dependents.attendance} حضور</li>}
                                {deactivateTarget.dependents.enrollments > 0 && <li>{deactivateTarget.dependents.enrollments} تسجيل</li>}
                            </Box>
                        )}
                    </Typography>
                    <Typography>هل تريد إلغاء تفعيله بدلاً من حذفه للحفاظ على البيانات التاريخية؟</Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeactivateTarget(null)}>إلغاء</Button>
                    <Button onClick={handleDeactivate} color="warning" variant="contained">إلغاء التفعيل</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default AdminAssignments;
