import React from 'react';
import { AppBar, Toolbar, Typography, IconButton, Badge, Box } from '@mui/material';
import { Menu, Notifications, AccountCircle, LocalShipping } from '@mui/icons-material';

const Header = () => {
  return (
    <AppBar
      position="fixed"
      className="header"
      elevation={1}
      sx={{ zIndex: (theme) => theme.zIndex.drawer + 2, backgroundColor: 'transparent', boxShadow: 'none' }}
    >
      <Toolbar sx={{ minHeight: 64, paddingLeft: 2, paddingRight: 2 }}>
        <IconButton
          size="large"
          edge="start"
          color="inherit"
          aria-label="menu"
          sx={{ mr: 1, color: 'var(--primary)' }}
        >
          <Menu />
        </IconButton>

        <LocalShipping sx={{ mr: 1, color: 'var(--primary)' }} />

        <Typography variant="h6" component="div" sx={{ fontWeight: 700, color: 'var(--text)', ml: 1 }}>
          AI Delivery Predictor
        </Typography>

        <Typography variant="body2" sx={{ color: 'var(--muted)', ml: 1 }}>
          Deliver smarter with AI
        </Typography>

        <Box sx={{ marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
          <IconButton size="large" aria-label="show notifications" color="inherit">
            <Badge badgeContent={4} color="error">
              <Notifications sx={{ color: 'var(--muted)' }} />
            </Badge>
          </IconButton>

          <IconButton size="large" edge="end" aria-label="account of current user" color="inherit">
            <AccountCircle sx={{ color: 'var(--muted)' }} />
          </IconButton>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Header;