// src/pages/admin/AdminStudents.jsx
import React, { useMemo } from 'react';
import { Box, Typography, Avatar, Chip, IconButton, Tooltip } from '@mui/material';
import { Edit, Delete, Visibility } from '@mui/icons-material';
import ReusableTable from '../../component/comman/Table';

const mockStudents = [
    { id: 1, name: 'علي يوسف',   email: 'ali@school.com',   grade: 'الصف العاشر', teacher: 'أحمد حسن',  status: 'نشط'   },
    { id: 2, name: 'منى سمير',    email: 'mona@school.com',  grade: 'الصف الحادي عشر', teacher: 'سارة محمد',  status: 'نشط'   },
    { id: 3, name: 'كريم طارق',   email: 'karim@school.com', grade: 'الصف التاسع',  teacher: 'عمر خالد',   status: 'غير نشط' },
    { id: 4, name: 'ليلى إبراهيم', email: 'layla@school.com', grade: 'الصف الثاني عشر', teacher: 'نور علي',      status: 'نشط'   },
];

const AdminStudents = () => {
    const columns = useMemo(() => [
        {
            id: 'name',
            label: 'الطالب',
            render: (s) => (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Avatar
                        sx={{
                            bgcolor: 'secondary.main',
                            color: 'secondary.contrastText',
                            width: 36, height: 36, fontSize: 14,
                        }}
                    >
                        {s.name[0]}
                    </Avatar>
                    {s.name}
                </Box>
            ),
        },
        { id: 'email',   label: 'البريد الإلكتروني' },
        { id: 'grade',   label: 'الصف' },
        { id: 'teacher', label: 'المعلم' },
        {
            id: 'status',
            label: 'الحالة',
            render: (s) => (
                <Chip
                    label={s.status}
                    color={s.status === 'نشط' ? 'success' : 'default'}
                    size="small"
                />
            ),
        },
        {
            id: 'actions',
            label: 'الإجراءات',
            render: () => (
                <>
                    <Tooltip title="عرض"><IconButton size="small" color="info"><Visibility fontSize="small" /></IconButton></Tooltip>
                    <Tooltip title="تعديل"><IconButton size="small" color="primary"><Edit fontSize="small" /></IconButton></Tooltip>
                    <Tooltip title="حذف"><IconButton size="small" color="error"><Delete fontSize="small" /></IconButton></Tooltip>
                </>
            ),
        },
    ], []);

    return (
        <Box>
            <Typography variant="h5" fontWeight={700} mb={3}>إدارة الطلاب</Typography>
            <ReusableTable
                columns={columns}
                data={mockStudents}
                pagination={true}
                defaultRowsPerPage={10}
                emptyMessage="لا يوجد طلاب حالياً."
            />
        </Box>
    );
};

export default AdminStudents;
