// src/pages/teacher/TeacherStudents.jsx
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
    Box, Typography, Chip, IconButton, Tooltip, Button, Dialog, DialogTitle,
    DialogContent, DialogActions, CircularProgress, Alert, Stack, TextField, Stack as MStack,
    Grid,
} from '@mui/material';
import { Edit, Delete, Add, Search } from '@mui/icons-material';

import studentsApi from '../../api/services/studentsApi';
import StudentFormDialog from '../../component/teacher/StudentFormDialog';
import EnrollmentManager from '../../component/teacher/EnrollmentManager';
import ReusableTable from '../../component/comman/Table';

const TeacherStudents = () => {
    // ── list state ───────────────────────────────────────────────────────────
    const [students, setStudents]     = useState([]);
    const [total, setTotal]           = useState(0);
    const [loading, setLoading]       = useState(true);
    const [fetchError, setFetchError] = useState('');

    // ── pagination + search ──────────────────────────────────────────────────
    const [page, setPage]               = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [search, setSearch]           = useState('');
    const [searchInput, setSearchInput] = useState('');

    // ── dialog state ─────────────────────────────────────────────────────────
    const [dialogMode, setDialogMode]         = useState(null);
    const [editingStudent, setEditingStudent] = useState(null);
    const [submitError, setSubmitError]       = useState('');

    // ── delete state ─────────────────────────────────────────────────────────
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting]         = useState(false);

    // ── enrollment manager state ─────────────────────────────────────────────
    const [enrollTarget, setEnrollTarget] = useState(null);

    const fetchStudents = useCallback(async () => {
        setLoading(true);
        setFetchError('');
        try {
            const params = { page: page + 1, limit: rowsPerPage };
            if (search) params.search = search;
            const res = await studentsApi.list(params);
            setStudents(res.data.data || []);
            setTotal(res.data.pagination?.total ?? 0);
        } catch (err) {
            setFetchError(err.response?.data?.message || 'فشل تحميل الطلاب');
        } finally {
            setLoading(false);
        }
    }, [page, rowsPerPage, search]);

    useEffect(() => { fetchStudents(); }, [fetchStudents]);

    // Debounce search
    useEffect(() => {
        const t = setTimeout(() => {
            setSearch(searchInput);
            setPage(0);
        }, 400);
        return () => clearTimeout(t);
    }, [searchInput]);

    // ── dialog handlers ──────────────────────────────────────────────────────
    const openCreate = () => {
        setEditingStudent(null);
        setSubmitError('');
        setDialogMode('create');
    };

    const openEdit = (student) => {
        setEditingStudent(student);
        setSubmitError('');
        setDialogMode('edit');
    };

    const closeDialog = () => setDialogMode(null);

    const handleFormSubmit = async (values) => {
        try {
            if (dialogMode === 'edit' && editingStudent) {
                await studentsApi.update(editingStudent._id, values);
            } else {
                await studentsApi.create(values);
                setPage(0);
            }
            setSubmitError('');
            setDialogMode(null);
            await fetchStudents();
        } catch (err) {
            setSubmitError(err.response?.data?.message || 'فشل حفظ بيانات الطالب');
            throw err;
        }
    };

    // ── delete handler ───────────────────────────────────────────────────────
    const confirmDelete = async () => {
        if (!deleteTarget) return;
        setDeleting(true);
        try {
            await studentsApi.remove(deleteTarget._id);
            setDeleteTarget(null);
            if (students.length === 1 && page > 0) setPage(page - 1);
            else await fetchStudents();
        } catch (err) {
            setFetchError(err.response?.data?.message || 'فشل حذف الطالب');
            setDeleteTarget(null);
        } finally {
            setDeleting(false);
        }
    };

    // ── columns ──────────────────────────────────────────────────────────────
    const columns = useMemo(() => [
        {
            id: 'studentNumber',
            label: 'الرقم',
            render: (s) => (
                <Chip label={s.studentNumber} size="small" color="primary" variant="outlined" />
            ),
        },
        { id: 'fullName', label: 'الاسم الكامل' },
        { id: 'address',  label: 'العنوان', render: (s) => s.address || '—' },
        { id: 'phone',    label: 'هاتف الطالب', render: (s) => s.phone || '—' },
        { id: 'parentPhone', label: 'هاتف ولي الأمر', render: (s) => s.parentPhone || '—' },
        {
            id: 'enrollments',
            label: 'المواد المسجّلة',
            render: (s) => (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {(s.enrollments || []).length === 0
                        ? <Typography variant="caption" color="text.secondary">—</Typography>
                        : (s.enrollments || []).map((e, i) => (
                            <Chip key={i} label={e.subject?.name || '—'} size="small" />
                        ))
                    }
                </Box>
            ),
        },
        {
            id: 'actions',
            label: 'إجراءات',
            render: (s) => (
                <>
                    <Tooltip title="إدارة التسجيلات">
                        <Button size="small" variant="outlined" onClick={() => setEnrollTarget(s)} sx={{ mr: 0.5 }}>
                            تسجيلات
                        </Button>
                    </Tooltip>
                    <Tooltip title="تعديل">
                        <IconButton size="small" color="primary" onClick={() => openEdit(s)}>
                            <Edit fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="حذف">
                        <IconButton size="small" color="error" onClick={() => setDeleteTarget(s)}>
                            <Delete fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </>
            ),
        },
    ], []);

    return (
        <Box sx={{display: "flex" , flexDirection: "column" , gap: "1rem"}}>
            {/* Label */}
            <Typography variant="h5" fontWeight={700}>إدارة الطلاب</Typography>

            {/* container */}
            <Grid container alignItems="center" gap={1}>

                <Grid size={{ xs: 12, lg: 6 }}>
                    <TextField
                        size="small"
                        placeholder="بحث بالاسم أو الرقم"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        InputProps={{ startAdornment: <Search fontSize="small" sx={{ ml: 1, color: 'text.secondary' }} /> }}
                        sx={{ minWidth: 240 }}
                    />
                </Grid>

                <Grid size={{ xs: 12, lg: 2}}>
                    <Button variant="contained" startIcon={<Add />} onClick={openCreate}>
                        إضافة طالب
                    </Button>
                </Grid>

            </Grid>

            {fetchError && <Alert severity="error" sx={{ mb: 2 }}>{fetchError}</Alert>}

            <ReusableTable
                columns={columns}
                data={students}
                loading={loading}
                emptyMessage='لا يوجد طلاب. اضغط "إضافة طالب" لإضافة أول طالب.'
                serverPagination={{
                    page,
                    rowsPerPage,
                    total,
                    onPageChange:        (newPage) => setPage(newPage),
                    onRowsPerPageChange: (n)       => { setRowsPerPage(n); setPage(0); },
                }}
            />

            <StudentFormDialog
                open={dialogMode !== null}
                mode={dialogMode}
                initialValues={editingStudent}
                onClose={closeDialog}
                onSubmit={handleFormSubmit}
                submitError={submitError}
            />

            <EnrollmentManager
                open={Boolean(enrollTarget)}
                student={enrollTarget}
                onClose={() => { setEnrollTarget(null); fetchStudents(); }}
            />

            <Dialog open={Boolean(deleteTarget)} onClose={() => !deleting && setDeleteTarget(null)}>
                <DialogTitle>حذف الطالب؟</DialogTitle>
                <DialogContent>
                    <Typography>
                        هل أنت متأكد من حذف <b>{deleteTarget?.fullName}</b>؟ سيتم إخفاء الطالب من قائمتك مع الاحتفاظ بسجلات الحضور السابقة.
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

export default TeacherStudents;
