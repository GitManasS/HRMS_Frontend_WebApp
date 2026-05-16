import React from 'react';
import { Box } from '@mui/material';

// Legacy Layout is now a pass-through — AppShell provides the navigation.
// Kept as a wrapper so existing imports `import Layout from "../Layout"` keep working.
const Layout = ({ children }) => (
  <Box sx={{ width: '100%', p: { xs: 1, sm: 2 } }}>{children}</Box>
);

export default Layout;
