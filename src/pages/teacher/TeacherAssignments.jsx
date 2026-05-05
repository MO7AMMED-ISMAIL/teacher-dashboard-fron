// src/pages/teacher/TeacherAssignments.jsx
import React, { useMemo } from 'react';
import { Box, Chip, Typography } from '@mui/material';
import ReusableTable from '../../component/comman/Table';

const tableData = Array.from({ length: 48 }).map((_, i) => {
    const statuses = ['معلق', 'تم التسليم', 'تم التصحيح'];
    return {
        id:       i + 1,
        user:     i % 3 === 0 ? 'علي يوسف' : i % 3 === 1 ? 'منى سمير' : 'كريم طارق',
        amount:   `${10 + (i % 5) * 5}`,
        due_date: `2024-07-${10 + (i % 20)}`,
        status:   statuses[i % 3],
    };
});

const statusColor = (s) =>
    s === 'تم التصحيح' ? 'success' : s === 'تم التسليم' ? 'info' : 'warning';

const TeacherAssignments = () => {
    const columns = useMemo(() => [
        { id: 'user',     label: 'اسم الطالب',     width: '25%' },
        { id: 'amount',   label: 'الدرجة',   width: '20%' },
        { id: 'due_date', label: 'تاريخ التسليم', width: '25%' },
        {
            id: 'status',
            label: 'الحالة',
            width: '20%',
            render: (row) => <Chip label={row.status} color={statusColor(row.status)} size="small" />,
        },
    ], []);

    return (
        <Box>
            <Typography variant="h5" fontWeight={700} mb={3}>التكليفات (الاختبارات)</Typography>
            <ReusableTable
                columns={columns}
                data={tableData}
                pagination={true}
                defaultRowsPerPage={10}
                rowsPerPageOptions={[5, 10, 25, 50]}
                emptyMessage="لا توجد تكليفات بعد."
            />
        </Box>
    );
};

export default TeacherAssignments;
