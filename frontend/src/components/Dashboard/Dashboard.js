import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Alert
} from '@mui/material';
import {
  LocalShipping,
  Schedule,
  CheckCircle,
  Warning,
  Timeline
} from '@mui/icons-material';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalShipments: 0,
    inTransit: 0,
    delivered: 0,
    delayed: 0
  });
  
  const [recentShipments, setRecentShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

    useEffect(() => {
      const load = async () => {
        try {
          setLoading(true);
          const metricsRes = await fetch('/api/analytics/summary');
          const metricsData = await metricsRes.json();
          if (metricsData && metricsData.success) {
            setStats({
              totalShipments: metricsData.metrics.total || 0,
              inTransit: metricsData.metrics.inTransit || 0,
              delivered: metricsData.metrics.delivered || 0,
              delayed: metricsData.metrics.exceptions || 0
            });
          }

          const recentRes = await fetch('/api/shipments');
          const recentData = await recentRes.json();
          if (recentData && recentData.success) {
            setRecentShipments(recentData.shipments.slice(0, 5));
          }
        } catch (err) {
          console.error('Failed to load dashboard data', err);
        } finally {
          setLoading(false);
        }
      };
      load();
    }, []);

  const getStatusColor = (status) => {
    const colors = {
      'created': 'default',
      'picked_up': 'info',
      'in_transit': 'primary',
      'out_for_delivery': 'warning',
      'delivered': 'success',
      'exception': 'error'
    };
    return colors[status] || 'default';
  };

  const getStatusIcon = (status) => {
    const icons = {
      'created': <Schedule />,
      'picked_up': <LocalShipping />,
      'in_transit': <Timeline />,
      'out_for_delivery': <LocalShipping />,
      'delivered': <CheckCircle />,
      'exception': <Warning />
    };
    return icons[status] || <LocalShipping />;
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" component="h1" sx={{ fontWeight: 600, mb: 3 }}>
        AI Delivery Dashboard
      </Typography>

      <Alert severity="info" sx={{ mb: 3 }}>
        🤖 AI-powered delivery predictions are active. System processing real-time logistics data.
      </Alert>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <LocalShipping sx={{ fontSize: 40, color: 'primary.main', mr: 2 }} />
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Total Shipments
                  </Typography>
                  <Typography variant="h4">
                    {stats.totalShipments}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Timeline sx={{ fontSize: 40, color: 'info.main', mr: 2 }} />
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    In Transit
                  </Typography>
                  <Typography variant="h4">
                    {stats.inTransit}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <CheckCircle sx={{ fontSize: 40, color: 'success.main', mr: 2 }} />
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Delivered
                  </Typography>
                  <Typography variant="h4">
                    {stats.delivered}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Warning sx={{ fontSize: 40, color: 'error.main', mr: 2 }} />
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Exceptions
                  </Typography>
                  <Typography variant="h4">
                    {stats.delayed}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Recent Shipments */}
        <Grid item xs={12} lg={6}>
          <Paper sx={{ p: 2, minHeight: 320 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Recent Shipments
            </Typography>
            {recentShipments.length === 0 && (
              <Typography variant="body2" color="textSecondary">No recent shipments</Typography>
            )}
            {recentShipments.map((shipment) => (
              <Card
                key={shipment._id}
                sx={{ mb: 2, cursor: 'pointer', transition: 'transform 150ms ease, box-shadow 150ms ease', '&:hover': { transform: 'translateY(-4px)' } }}
                role="button"
                tabIndex={0}
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); navigate(`/tracking/${shipment.trackingNumber}`); }}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); navigate(`/tracking/${shipment.trackingNumber}`); } }}
              >
                <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis' }} noWrap>
                      {shipment.trackingNumber}
                    </Typography>
                    <Chip
                      label={shipment.status.replace('_', ' ').toUpperCase()}
                      color={getStatusColor(shipment.status)}
                      size="small"
                      icon={getStatusIcon(shipment.status)}
                    />
                  </Box>
                  <Typography variant="body2" color="textSecondary" sx={{ mb: 1, overflow: 'hidden', textOverflow: 'ellipsis' }} noWrap>
                    {shipment.customer.name}
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    {new Date(shipment.createdAt).toLocaleDateString()}
                  </Typography>
                </CardContent>
              </Card>
            ))}
          </Paper>
        </Grid>

        {/* AI Features */}
        <Grid item xs={12} lg={6}>
          <Paper sx={{ p: 2, height: 400 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              AI-Powered Features
            </Typography>
            
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                🎯 Delivery Time Predictions
              </Typography>
              <Typography variant="body2" color="textSecondary">
                AI analyzes traffic, weather, and historical data for accurate delivery estimates.
              </Typography>
            </Box>

            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                🔍 Risk Analysis
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Proactive delay prediction and route optimization recommendations.
              </Typography>
            </Box>

            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                💬 Smart Communications  
              </Typography>
              <Typography variant="body2" color="textSecondary">
                AI-generated personalized customer updates via Email and SMS.
              </Typography>
            </Box>

            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                📊 Real-time Analytics
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Live dashboard with predictive insights and performance metrics.
              </Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;