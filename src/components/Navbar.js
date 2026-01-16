import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Box,
  Container,
} from '@mui/material';
import {
  AccountCircle,
  Work,
  People,
  Dashboard,
  Add,
  Logout,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    handleMenuClose();
    navigate('/');
  };

  return (
    <AppBar position="static" elevation={1}>
      <Container maxWidth="lg">
        <Toolbar>
          <Typography
            variant="h6"
            component={Link}
            to="/"
            sx={{
              flexGrow: 1,
              textDecoration: 'none',
              color: 'inherit',
              fontWeight: 'bold',
            }}
          >
            Freelanco
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Button
              color="inherit"
              component={Link}
              to="/projects"
              startIcon={<Work />}
            >
              Projects
            </Button>
            
            <Button
              color="inherit"
              component={Link}
              to="/freelancers"
              startIcon={<People />}
            >
              Freelancers
            </Button>

            {isAuthenticated ? (
              <>
                <Button
                  color="inherit"
                  component={Link}
                  to="/dashboard"
                  startIcon={<Dashboard />}
                >
                  Dashboard
                </Button>

                {user?.role === 'client' || user?.role === 'both' ? (
                  <Button
                    color="inherit"
                    component={Link}
                    to="/create-project"
                    startIcon={<Add />}
                  >
                    Post Project
                  </Button>
                ) : null}

                <IconButton
                  size="large"
                  onClick={handleMenuOpen}
                  color="inherit"
                >
                  {user?.profile?.profileImage ? (
                    <Avatar
                      src={user.profile.profileImage}
                      sx={{ width: 32, height: 32 }}
                    />
                  ) : (
                    <AccountCircle />
                  )}
                </IconButton>

                <Menu
                  anchorEl={anchorEl}
                  open={Boolean(anchorEl)}
                  onClose={handleMenuClose}
                >
                  <MenuItem
                    onClick={() => {
                      navigate(`/profile/${user.id}`);
                      handleMenuClose();
                    }}
                  >
                    View Profile
                  </MenuItem>
                  <MenuItem onClick={handleLogout}>
                    <Logout sx={{ mr: 1 }} />
                    Logout
                  </MenuItem>
                </Menu>
              </>
            ) : (
              <>
                <Button color="inherit" component={Link} to="/login">
                  Login
                </Button>
                <Button
                  variant="outlined"
                  color="inherit"
                  component={Link}
                  to="/register"
                  sx={{ ml: 1 }}
                >
                  Sign Up
                </Button>
              </>
            )}
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Navbar;
