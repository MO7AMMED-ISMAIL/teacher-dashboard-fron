// src/pages/teacher/TeacherAttendanceHistory.jsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    Box, Typography, Card, CardContent, Stack, MenuItem, TextField,
    CircularProgress, Alert, Chip, Tabs, Tab,
} from '@mui/material';

import subjectsApi from '../../api/services/subjectsApi';
import attendanceApi from '../../api/services/attendanceApi';
import ReusableTable from '../../component/comman/Table';

const todayStr = () => {
    const d = new Date();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${m}-${day}`;
};

const monthAgo = () => {
    const d = new Date();
    d.setMonth(d.getMonth() - 1);
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${m}-${day}`;
};

const fmtDate = (iso) => {
    if (!iso) return '—';
    const d = new Date(iso);
    return d.toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });
};

const rateColor = (rate) => {
    if (rate >= 80) return 'success';
    if (rate >= 60) return 'warning';
    return 'error';
};

const TeacherAttendanceHistory = () => {
    const [tab, setTab] = useState(0);

    const [subjects, setSubjects] = useState([]);
    const [subject, setSubject] = useState('');
    const [from, setFrom] = useState(monthAgo());
    const [to, setTo] = useState(todayStr());

    // History tab state
    const [history, setHistory] = useState([]);
    const [historyTotal, setHistoryTotal] = useState(0);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [historyError, setHistoryError] = useState('');

    // Summary tab state
    const [summary, setSummary] = useState([]);
    const [summaryLoading, setSummaryLoading] = useState(false);
    const [summaryError, setSummaryError] = useState('');

    useEffect(() => {
        subjectsApi.list({ limit: 100 })
            .then((res) => setSubjects(res.data.data || []))
            .catch(() => {});
    }, []);

    const fetchHistory = useCallback(async () => {
        setHistoryLoading(true);
        setHistoryError('');
        try {
            const params = { page: page + 1, limit: rowsPerPage };
            if (subject) params.subject = subject;
            if (from) params.from = from;
            if (to) params.to = to;
            const res = await attendanceApi.list(params);
            setHistory(res.data.data || []);
            setHistoryTotal(res.data.pagination?.total ?? 0);
        } catch (err) {
            setHistoryError(err.response?.data?.message || 'فشل تحميل السجل');
        } finally {
            setHistoryLoading(false);
        }
    }, [page, rowsPerPage, subject, from, to]);

    const fetchSummary = useCallback(async () => {
        if (!subject) {
            setSummary([]);
            return;
        }
        setSummaryLoading(true);
        setSummaryError('');
        try {
            const res = await attendanceApi.getSummary(subject);
            setSummary(res.data.data || []);
        } catch (err) {
            setSummaryError(err.response?.data?.message || 'فشل تحميل الملخص');
        } finally {
            setSummaryLoading(false);
        }
    }, [subject]);

    useEffect(() => {
        if (tab === 0) fetchHistory();
        else fetchSummary();
    }, [tab, fetchHistory, fetchSummary]);

    const historyColumns = useMemo(() => [
        { id: 'date', label: 'التاريخ', render: (r) => fmtDate(r.date) },
        { id: 'subject', label: 'المادة', render: (r) => r.subject?.name || '—' },
        { id: 'total', label: 'الإجمالي', render: (r) => r.summary?.total || 0 },
        {
            id: 'present', label: 'حاضر',
            render: (r) => <Chip size="small" label={r.summary?.present || 0} color="success" variant="outlined" />,
        },
        {
            id: 'absent', label: 'غائب',
            render: (r) => <Chip size="small" label={r.summary?.absent || 0} color="error" variant="outlined" />,
        },
        {
            id: 'late', label: 'متأخر',
            render: (r) => <Chip size="small" label={r.summary?.late || 0} color="warning" variant="outlined" />,
        },
    ], []);

    const summaryColumns = useMemo(() => [
        {
            id: 'studentNumber', label: 'الرقم',
            render: (r) => <Chip label={r.student?.studentNumber} size="small" color="primary" variant="outlined" />,
        },
        { id: 'fullName', label: 'الاسم', render: (r) => r.student?.fullName || '—' },
        { id: 'totalSessions', label: 'الحصص' },
        {
            id: 'present', label: 'حاضر',
            render: (r) => <Chip size="small" label={r.present} color="success" variant="outlined" />,
        },
        {
            id: 'absent', label: 'غائب',
            render: (r) => <Chip size="small" label={r.absent} color="error" variant="outlined" />,
        },
        {
            id: 'late', label: 'متأخر',
            render: (r) => <Chip size="small" label={r.late} color="warning" variant="outlined" />,
        },
        {
            id: 'attendanceRate', label: 'النسبة',
            render: (r) => <Chip label={`${r.attendanceRate}%`} color={rateColor(r.attendanceRate)} />,
        },
    ], []);

    return (
        <Box>
            <Typography variant="h5" fontWeight={700} mb={3}>سجل الحضور</Typography>

            <Card sx={{ mb: 3 }}>
                <CardContent>
                    <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                        <TextField
                            select
                            label="المادة"
                            value={subject}
                            onChange={(e) => { setSubject(e.target.value); setPage(0); }}
                            fullWidth
                        >
                            <MenuItem value="">— كل المواد —</MenuItem>
                            {subjects.filter(s => s.isActive).map((s) => (
                                <MenuItem key={s._id} value={s._id}>{s.name}</MenuItem>
                            ))}
                        </TextField>

                        {tab === 0 && (
                            <>
                                <TextField
                                    label="من"
                                    type="date"
                                    value={from}
                                    onChange={(e) => { setFrom(e.target.value); setPage(0); }}
                                    fullWidth
                                    InputLabelProps={{ shrink: true }}
                                />
                                <TextField
                                    label="إلى"
                                    type="date"
                                    value={to}
                                    onChange={(e) => { setTo(e.target.value); setPage(0); }}
                                    fullWidth
                                    InputLabelProps={{ shrink: true }}
                                />
                            </>
                        )}
                    </Stack>
                </CardContent>
            </Card>

            <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
                <Tab label="السجل" />
                <Tab label="ملخص الحضور لكل طالب" />
            </Tabs>

            {tab === 0 && (
                <>
                    {historyError && <Alert severity="error" sx={{ mb: 2 }}>{historyError}</Alert>}
                    <ReusableTable
                        columns={historyColumns}
                        data={history}
                        loading={historyLoading}
                        emptyMessage="لا توجد سجلات حضور."
                        serverPagination={{
                            page,
                            rowsPerPage,
                            total: historyTotal,
                            onPageChange:        (newPage) => setPage(newPage),
                            onRowsPerPageChange: (n)       => { setRowsPerPage(n); setPage(0); },
                        }}
                    />
                </>
            )}

            {tab === 1 && (
                <>
                    {!subject && <Alert severity="info" sx={{ mb: 2 }}>اختر مادة لعرض ملخص حضور طلابها.</Alert>}
                    {summaryError && <Alert severity="error" sx={{ mb: 2 }}>{summaryError}</Alert>}
                    {subject && (
                        <ReusableTable
                            columns={summaryColumns}
                            data={summary}
                            loading={summaryLoading}
                            emptyMessage="لا توجد بيانات حضور لهذه المادة بعد."
                        />
                    )}
                </>
            )}
        </Box>
    );
};

export default TeacherAttendanceHistory;
