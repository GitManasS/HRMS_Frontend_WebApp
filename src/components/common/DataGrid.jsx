import React from 'react';
import PropTypes from 'prop-types';
import { Button, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip, TablePagination, Box } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

const CustomDataGrid = ({ columns, rows, totalCount, page, pageSize, onPageChange, onPageSizeChange, toolbar, onEdit, onDelete }) => {
    return (
        <Paper sx={{
            maxWidth: '100%',
            '@media (min-width:600px)': { maxWidth: '1330px' }
        }}>
            {toolbar && (
                <Box sx={{ position: 'sticky', top: 0, zIndex: 2, backgroundColor: 'white', textTransform: 'none' }}>
                    {toolbar}
                </Box>
            )}
            <TableContainer sx={{ maxHeight: 'calc(100% - 56px)', overflowX: 'auto' }}>
                <Table stickyHeader>
                    <TableHead>
                        <TableRow>
                            {columns.map((col) => (
                                <TableCell
                                    key={col.field}
                                    sx={{
                                        minWidth: { xs: '100px', sm: col.minWidth },
                                        maxWidth: { xs: '200px', sm: col.maxWidth },
                                        position: 'sticky',
                                        top: 0,
                                        backgroundColor: 'grey.50',
                                        color: 'text.primary',
                                        fontWeight: 'bold',
                                        textAlign: 'center',
                                        padding: '10px',
                                        borderBottom: '2px solid #E2E8F0',
                                        zIndex: 1,
                                        '&:first-of-type': {
                                            borderTopLeftRadius: '8px',
                                        },
                                        '&:last-of-type': {
                                            borderTopRightRadius: '8px',
                                        },
                                    }}
                                >
                                    {col.headerName}
                                </TableCell>
                            ))}
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {rows.map((row) => (
                            <TableRow key={row.id}>
                                {columns.map((col) => (
                                    <TableCell
                                        key={col.field}
                                        sx={{
                                            minWidth: col.minWidth,
                                            maxWidth: col.maxWidth,
                                            whiteSpace: 'nowrap',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                        }}
                                    >
                                        {col.renderCell ? col.renderCell(row) : (
                                            <Tooltip title={row[col.field] || ''} arrow>
                                                <span>{row[col.field]}</span>
                                            </Tooltip>
                                        )}
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <TablePagination
                component="div"
                count={totalCount}
                page={page}
                onPageChange={(e, newPage) => onPageChange(newPage)}
                rowsPerPage={pageSize}
                onRowsPerPageChange={(e) => onPageSizeChange(parseInt(e.target.value, 10))}
                sx={{
                    position: 'sticky',
                    bottom: 0,
                    backgroundColor: 'white',
                    '@media (max-width:600px)': {
                        '.MuiTablePagination-toolbar': { flexWrap: 'wrap' },
                        '.MuiTablePagination-spacer': { display: 'none' },
                        '.MuiTablePagination-actions': { margin: '8px 0' }
                    }
                }}
            />
        </Paper>

    );
};

CustomDataGrid.propTypes = {
    columns: PropTypes.arrayOf(PropTypes.shape({
        field: PropTypes.string.isRequired,
        headerName: PropTypes.string.isRequired,
        minWidth: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
        maxWidth: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
        renderCell: PropTypes.func,
    })).isRequired,
    rows: PropTypes.arrayOf(PropTypes.object).isRequired,
    totalCount: PropTypes.number.isRequired,
    page: PropTypes.number.isRequired,
    pageSize: PropTypes.number.isRequired,
    onPageChange: PropTypes.func.isRequired,
    onPageSizeChange: PropTypes.func.isRequired,
    toolbar: PropTypes.node,
    onEdit: PropTypes.func,
    onDelete: PropTypes.func,
};

export default CustomDataGrid;
