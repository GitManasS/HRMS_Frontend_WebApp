// import React, { useState } from 'react';
// import AppBar from '@mui/material/AppBar';
// import Toolbar from '@mui/material/Toolbar';
// import IconButton from '@mui/material/IconButton';
// import Container from '@mui/material/Container';
// import Button from '@mui/material/Button';
// import MenuIcon from '@mui/icons-material/Menu';
// import Box from '@mui/material/Box';
// import Menu from '@mui/material/Menu';
// import MenuItem from '@mui/material/MenuItem';
// import { useNavigate, useLocation } from 'react-router-dom';
// import useMediaQuery from '@mui/material/useMediaQuery';
// import { useTheme } from '@mui/material/styles';
// import Logo from '../../Assets/file.png';

// const pages = [
//   { label: 'Dashboard', path: '/dashboard' },
//   { label: 'News', path: '/' },
//   { label: 'Add News', path: '/add-news' },
//   { label: 'Edit News', path: '/edit-news' },
//   { label: 'Contact Us', path: '/contact-us' },
// ];

// const Header = ({ transparent }) => {
//   const [menuAnchor, setMenuAnchor] = useState(null);
//   const navigate = useNavigate();
//   const location = useLocation();
//   const theme = useTheme();
//   const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

//   const handleLogout = () => {
//     sessionStorage.removeItem('token');
//     sessionStorage.removeItem('user');
//     navigate('/login');
//     if (window.history) {
//       window.history.pushState(null, '', '/login');
//       window.history.forward();
//     }
//   };

//   const handleMenuOpen = (event) => {
//     setMenuAnchor(event.currentTarget);
//   };

//   const handleMenuClose = () => {
//     setMenuAnchor(null);
//   };

//   return (
//     <AppBar
//       position="static"
//       sx={{
//         background: transparent
//           ? 'transparent'
//           : 'linear-gradient(90deg, #007bff, #00aaff)',
//         boxShadow: transparent ? 'none' : '0 4px 6px rgba(0,0,0,0.1)',
//         transition: 'background-color 0.3s ease',
//       }}
//     >
//       <Container maxWidth="xl">
//         <Toolbar
//           sx={{
//             display: 'flex',
//             justifyContent: 'space-between',
//             alignItems: 'center',
//             px: { xs: 2, sm: 3, md: 4 },
//             minHeight: { xs: 64, sm: 70, md: 90 },
//           }}
//         >
//           {/* Left: Logo */}
//           <Box sx={{ display: 'flex', alignItems: 'center' }}>
//             <IconButton
//               edge="start"
//               aria-label="home"
//               onClick={() => navigate('/dashboard')}
//               sx={{
//                 '&:hover': { backgroundColor: 'transparent' },
//               }}
//             >
//               <img
//                 src={Logo}
//                 width={isMobile ? 80 : 100}
//                 height={isMobile ? 40 : 60}
//                 alt="Brand Logo"
//                 style={{ borderRadius: '8px' }}
//               />
//             </IconButton>
//           </Box>

//           {/* Center: Navigation buttons (hidden on mobile) */}
//           <Box
//             sx={{
//               flexGrow: 1,
//               display: isMobile ? 'none' : 'flex',
//               justifyContent: 'center',
//             }}
//           >
//             {pages.map((page) => (
//               <Button
//                 key={page.label}
//                 onClick={() => navigate(page.path)}
//                 sx={{
//                   my: 2,
//                   mx: 2,
//                   fontWeight: 'bold',
//                   fontSize: '16px',
//                   color: 'white',
//                   '&:hover': {
//                     backgroundColor: 'transparent',
//                     color: '#ffeb3b',
//                   },
//                 }}
//               >
//                 {page.label}
//               </Button>
//             ))}
//           </Box>

//           {/* Right: Mobile menu and Logout */}
//           <Box sx={{ display: 'flex', alignItems: 'center' }}>
//             {isMobile && (
//               <>
//                 <IconButton
//                   size="large"
//                   aria-label="menu"
//                   onClick={handleMenuOpen}
//                   sx={{
//                     '&:hover': { backgroundColor: 'transparent' },
//                     color: 'white',
//                   }}
//                 >
//                   <MenuIcon />
//                 </IconButton>
//                 <Menu
//                   anchorEl={menuAnchor}
//                   open={Boolean(menuAnchor)}
//                   onClose={handleMenuClose}
//                   sx={{ mt: 2 }}
//                 >
//                   {pages.map((page) => (
//                     <MenuItem
//                       key={page.label}
//                       onClick={() => {
//                         handleMenuClose();
//                         navigate(page.path);
//                       }}
//                       sx={{
//                         fontWeight: 'bold',
//                         color: '#333',
//                         '&:hover': { backgroundColor: '#e0e0e0' },
//                       }}
//                     >
//                       {page.label}
//                     </MenuItem>
//                   ))}
//                 </Menu>
//               </>
//             )}
//             <Button
//               variant="outlined"
//               sx={{
//                 textTransform: 'none',
//                 ml: 2,
//                 fontWeight: 'bold',
//                 fontSize: '16px',
//                 color: 'white',
//                 borderColor: 'white',
//                 '&:hover': {
//                   backgroundColor: 'transparent',
//                   borderColor: '#ffeb3b',
//                   color: '#ffeb3b',
//                 },
//               }}
//               onClick={handleLogout}
//             >
//               Logout
//             </Button>
//           </Box>
//         </Toolbar>
//       </Container>
//     </AppBar>
//   );
// };

// export default Header;


/////////////////////////////////// Rishabh version start



import React, { useState } from 'react';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import IconButton from '@mui/material/IconButton';
import Container from '@mui/material/Container';
import Button from '@mui/material/Button';
import MenuIcon from '@mui/icons-material/Menu';
import Box from '@mui/material/Box';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { useNavigate, useLocation } from 'react-router-dom';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import Logo from '../../Assets/file.png';

const pages = [
  { label: 'Dashboard', path: '/dashboard' },
  { label: 'News', path: '/' },
  { label: 'Add News', path: '/add-news' },
  { label: 'Edit News', path: '/edit-news' },
  { label: 'Contact Us', path: '/contact-us' },
];

const Header = ({ transparent }) => {
  const [menuAnchor, setMenuAnchor] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const handleLogout = () => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    navigate('/login');
    if (window.history) {
      window.history.pushState(null, '', '/login');
      window.history.forward();
    }
  };

  const handleMenuOpen = (event) => {
    setMenuAnchor(event.currentTarget);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
  };

  return (
    <AppBar
      position="static"
      sx={{
        background: transparent
          ? 'transparent'
          : 'linear-gradient(90deg, #0f2027, #203a43, #2c5364)',
        boxShadow: transparent ? 'none' : '0 4px 20px rgba(0,0,0,0.2)',
        transition: 'background-color 0.4s ease',
        zIndex: 1100,
      }}
    >
      <Container maxWidth="xl">
        <Toolbar
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            px: { xs: 2, sm: 3, md: 4 },
            minHeight: { xs: 64, sm: 70, md: 90 },
          }}
        >
          {/* Left: Logo */}
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <IconButton
              edge="start"
              aria-label="home"
              onClick={() => navigate('/dashboard')}
              sx={{ '&:hover': { backgroundColor: 'transparent' }, p: 0 }}
            >
              <img
                src={Logo}
                width={isMobile ? 80 : 100}
                height={isMobile ? 40 : 60}
                alt="Brand Logo"
                style={{
                  borderRadius: '12px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                }}
              />
            </IconButton>
          </Box>

          {/* Center: Navigation buttons */}
          <Box
            sx={{
              flexGrow: 1,
              display: isMobile ? 'none' : 'flex',
              justifyContent: 'center',
            }}
          >
            {pages.map((page) => (
              <Button
                key={page.label}
                onClick={() => navigate(page.path)}
                sx={{
                  mx: 1.5,
                  fontWeight: 600,
                  fontSize: '15px',
                  color: location.pathname === page.path ? '#ffeb3b' : '#ffffff',
                  borderBottom: location.pathname === page.path ? '2px solid #ffeb3b' : 'none',
                  borderRadius: 0,
                  transition: 'color 0.3s ease, border 0.3s ease',
                  '&:hover': {
                    color: '#ffeb3b',
                    backgroundColor: 'transparent',
                  },
                }}
              >
                {page.label}
              </Button>
            ))}
          </Box>

          {/* Right: Mobile menu and Logout */}
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {isMobile && (
              <>
                <IconButton
                  size="large"
                  aria-label="menu"
                  onClick={handleMenuOpen}
                  sx={{
                    color: 'white',
                    '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.1)' },
                  }}
                >
                  <MenuIcon />
                </IconButton>
                <Menu
                  anchorEl={menuAnchor}
                  open={Boolean(menuAnchor)}
                  onClose={handleMenuClose}
                  sx={{ mt: 1 }}
                  PaperProps={{
                    elevation: 3,
                    sx: {
                      backgroundColor: '#ffffff',
                      minWidth: 180,
                      borderRadius: 2,
                    },
                  }}
                >
                  {pages.map((page) => (
                    <MenuItem
                      key={page.label}
                      onClick={() => {
                        handleMenuClose();
                        navigate(page.path);
                      }}
                      sx={{
                        fontWeight: 600,
                        color: '#333',
                        '&:hover': { backgroundColor: '#f0f0f0' },
                      }}
                    >
                      {page.label}
                    </MenuItem>
                  ))}
                </Menu>
              </>
            )}
            <Button
              variant="outlined"
              onClick={handleLogout}
              sx={{
                textTransform: 'none',
                ml: 2,
                fontWeight: 'bold',
                fontSize: '15px',
                px: 2.5,
                py: 1,
                color: 'white',
                borderColor: 'white',
                borderRadius: '8px',
                transition: 'all 0.3s ease',
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  borderColor: '#ffeb3b',
                  color: '#ffeb3b',
                },
              }}
            >
              Logout
            </Button>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Header;

