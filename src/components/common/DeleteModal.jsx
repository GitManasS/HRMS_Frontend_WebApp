import React from 'react';
import PropTypes from 'prop-types';
import { Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Button, Box, Typography } from '@mui/material';
import { Cancel as CancelIcon, Delete as DeleteIcon } from '@mui/icons-material';

const DeleteModal = ({ open, onClose, onDelete, message }) => {
    return (
        <Dialog
            open={open}
            onClose={onClose}
            aria-labelledby="delete-dialog-title"
            aria-describedby="delete-dialog-description"
            PaperProps={{
                style: {
                    borderRadius: 10,
                    padding: '20px',
                },
            }}
        >
            <DialogTitle id="delete-dialog-title">
                <Typography variant="h5" color="error" align="center">
                    Confirm Deletion
                </Typography>
            </DialogTitle>
            <DialogContent>
                <DialogContentText id="delete-dialog-description">
                    <Box display="flex" justifyContent="center" alignItems="center" p={2}>
                        <Typography variant="body1" color="textPrimary">
                            {message}
                        </Typography>
                    </Box>
                </DialogContentText>
            </DialogContent>
            <DialogActions>
                <Box display="flex" justifyContent="center" width="100%" pb={2}>
                    <Button
                        onClick={onClose}
                        variant="outlined"
                        color="primary"
                        startIcon={<CancelIcon />}
                        sx={{ marginRight: 2 }}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={onDelete}
                        variant="contained"
                        color="error"
                        startIcon={<DeleteIcon />}
                    >
                        Delete
                    </Button>
                </Box>
            </DialogActions>
        </Dialog>
    );
};

DeleteModal.propTypes = {
    open: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    onDelete: PropTypes.func.isRequired,
    message: PropTypes.string.isRequired,
};

export default DeleteModal;
