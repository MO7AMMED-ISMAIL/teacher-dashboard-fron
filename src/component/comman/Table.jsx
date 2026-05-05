// src/component/comman/Table.jsx
import React, { useState, useMemo } from 'react';
import {
    Paper, Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow, Box, Typography, Select, MenuItem,
    IconButton, FormControl, CircularProgress,
} from '@mui/material';
import { MdChevronLeft, MdChevronRight } from 'react-icons/md';
import { useTheme, alpha } from '@mui/material/styles';

/**
 * Reusable Table
 * ──────────────
 *   columns              [{ id, label, width?, align?, render?(row, index) }]
 *   data                 Array of row objects
 *   loading              boolean — show centered spinner
 *   emptyMessage         string — shown when there's no data
 *   pagination           boolean — show the pagination bar (default: true)
 *   defaultRowsPerPage   number (client mode only, default: 10)
 *   rowsPerPageOptions   number[] (default: [10, 25, 50, 100])
 *
 *   serverPagination     object — switches to server-side mode. Shape:
 *     {
 *       page:                 number (0-based),
 *       rowsPerPage:          number,
 *       total:                number (total records in the DB),
 *       onPageChange:         (newPage) => void,
 *       onRowsPerPageChange:  (newRowsPerPage) => void,
 *     }
 *
 *   When `serverPagination` is passed, `data` is expected to be ONLY the current
 *   page (the parent fetches it from the backend). The table will NOT slice.
 */
const ReusableTable = ({
    columns = [],
    data = [],
    loading = false,
    emptyMessage = 'No data available',
    pagination = true,
    defaultRowsPerPage = 10,
    rowsPerPageOptions = [10, 25, 50, 100],
    serverPagination = null,
}) => {
    const theme = useTheme();
    const isServer = Boolean(serverPagination);

    // Client pagination state (ignored when isServer)
    const [clientPage, setClientPage] = useState(0);
    const [clientRpp, setClientRpp]   = useState(defaultRowsPerPage);

    const page        = isServer ? serverPagination.page        : clientPage;
    const rowsPerPage = isServer ? serverPagination.rowsPerPage : clientRpp;
    const total       = isServer ? serverPagination.total       : data.length;
    const totalPages  = Math.max(1, Math.ceil(total / rowsPerPage));
    const startRecord = total === 0 ? 0 : page * rowsPerPage + 1;
    const endRecord   = Math.min((page + 1) * rowsPerPage, total);

    const pageData = useMemo(() => {
        if (isServer || !pagination) return data;
        return data.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
    }, [data, isServer, pagination, page, rowsPerPage]);

    const changePage = (next) => {
        if (next < 0 || next >= totalPages) return;
        if (isServer) serverPagination.onPageChange(next);
        else setClientPage(next);
    };

    const changeRowsPerPage = (value) => {
        const n = parseInt(value, 10);
        if (isServer) serverPagination.onRowsPerPageChange(n);
        else { setClientRpp(n); setClientPage(0); }
    };

    // ── Render ────────────────────────────────────────────────────────────────
    return (
        <Box>
            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            {columns.map((col) => (
                                <TableCell
                                    key={col.id}
                                    align={col.align || 'left'}
                                    sx={{ width: col.width || 'auto' }}
                                >
                                    {col.label}
                                </TableCell>
                            ))}
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={columns.length} align="center" sx={{ py: 6 }}>
                                    <CircularProgress size={28} />
                                </TableCell>
                            </TableRow>
                        ) : pageData.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={columns.length}
                                    align="center"
                                    sx={{ py: 5, color: 'text.secondary' }}
                                >
                                    {emptyMessage}
                                </TableCell>
                            </TableRow>
                        ) : (
                            pageData.map((row, rowIndex) => (
                                <TableRow key={row.id || row._id || rowIndex} hover>
                                    {columns.map((col) => (
                                        <TableCell
                                            key={col.id}
                                            align={col.align || 'left'}
                                            sx={{ color: 'text.primary' }}
                                        >
                                            {col.render ? col.render(row, rowIndex) : row[col.id]}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            {pagination && total > 0 && (
                <Box
                    sx={{
                        display: 'flex', alignItems: 'center',
                        justifyContent: 'space-between',
                        mt: 2, px: 1, flexWrap: 'wrap', gap: 1,
                    }}
                >
                    {/* Rows-per-page */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Typography variant="body2" color="text.secondary">Rows per page</Typography>
                        <FormControl size="small">
                            <Select
                                value={rowsPerPage}
                                onChange={(e) => changeRowsPerPage(e.target.value)}
                                sx={{ minWidth: 80 }}
                            >
                                {rowsPerPageOptions.map((opt) => (
                                    <MenuItem key={opt} value={opt}>{opt}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Box>

                    {/* Range info */}
                    <Typography variant="body2" color="text.secondary">
                        {startRecord}–{endRecord} of {total}
                    </Typography>

                    {/* Page nav */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <IconButton
                            onClick={() => changePage(page - 1)}
                            disabled={page === 0}
                            size="small"
                        >
                            <MdChevronLeft size={22} />
                        </IconButton>

                        {Array.from({ length: totalPages }).map((_, i) => {
                            const showPage =
                                i === 0 ||
                                i === totalPages - 1 ||
                                (i >= page - 1 && i <= page + 1);

                            if (showPage) {
                                const active = i === page;
                                return (
                                    <Box
                                        key={i}
                                        onClick={() => changePage(i)}
                                        sx={{
                                            minWidth: 34,
                                            height: 34,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            borderRadius: 1,
                                            cursor: 'pointer',
                                            fontWeight: active ? 700 : 500,
                                            color: active
                                                ? theme.palette.primary.contrastText
                                                : theme.palette.text.primary,
                                            bgcolor: active
                                                ? theme.palette.primary.main
                                                : 'transparent',
                                            '&:hover': {
                                                bgcolor: active
                                                    ? theme.palette.primary.dark
                                                    : alpha(theme.palette.primary.main, 0.08),
                                            },
                                        }}
                                    >
                                        {i + 1}
                                    </Box>
                                );
                            }
                            if (i === page - 2 || i === page + 2) {
                                return (
                                    <Typography
                                        key={i}
                                        variant="body2"
                                        color="text.secondary"
                                        sx={{ px: 0.5 }}
                                    >
                                        …
                                    </Typography>
                                );
                            }
                            return null;
                        })}

                        <IconButton
                            onClick={() => changePage(page + 1)}
                            disabled={page >= totalPages - 1}
                            size="small"
                        >
                            <MdChevronRight size={22} />
                        </IconButton>
                    </Box>
                </Box>
            )}
        </Box>
    );
};

export default ReusableTable;
