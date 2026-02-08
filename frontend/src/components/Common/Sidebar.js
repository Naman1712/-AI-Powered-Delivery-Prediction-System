import React from 'react';
import { NavLink } from 'react-router-dom';
import { Box, List, ListItem, ListItemIcon, ListItemText, Typography } from '@mui/material';
import { Home, Search, Analytics, ListAlt, AddBox, LocalShipping } from '@mui/icons-material';

const Sidebar = () => {
  const navItems = [
    { to: '/', label: 'Dashboard', icon: <Home /> },
    { to: '/tracking', label: 'Tracking', icon: <Search /> },
    { to: '/analytics', label: 'Analytics', icon: <Analytics /> },
    { to: '/shipments', label: 'Shipments', icon: <ListAlt /> },
    { to: '/shipments/create', label: 'Create Shipment', icon: <AddBox /> }
  ];

  return (
    <aside className="sidebar">
      <Box sx={{ mb: 2 }} className="logo">
        <Typography variant="h6" sx={{ fontWeight: 700, color: 'primary.main' }}>
          <LocalShipping sx={{ mr: 1, verticalAlign: 'middle' }} />
          AI Delivery
        </Typography>
      </Box>

      <List className="nav">
        {navItems.map((item) => (
          <ListItem key={item.to} disablePadding>
            <NavLink
              to={item.to}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              style={{ display: 'flex', alignItems: 'center', width: '100%', padding: '10px 12px', textDecoration: 'none', color: 'inherit' }}
            >
              <ListItemIcon sx={{ minWidth: 36 }}>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} />
            </NavLink>
          </ListItem>
        ))}
      </List>
    </aside>
  );
};

export default Sidebar;