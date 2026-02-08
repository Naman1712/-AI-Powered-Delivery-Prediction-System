import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  TextField,
  Button,
  Grid,
  CircularProgress,
  Card,
  CardContent
} from '@mui/material';
import { Search, Refresh, LocalShipping } from '@mui/icons-material';

const ShipmentList = () => {
  const navigate = useNavigate();
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredShipments, setFilteredShipments] = useState([]);

  useEffect(() => {
    // Load shipments from backend
    const fetchShipments = async () => {
      try {
        setLoading(true);
        const res = await axios.get('/api/shipments');
        if (res.data && res.data.success) {
          setShipments(res.data.shipments || []);
          setFilteredShipments(res.data.shipments || []);
        }
      } catch (err) {
        console.error('Failed to load shipments', err);
      } finally {
        setLoading(false);
      }
    };
    fetchShipments();
  }, []);

  useEffect(() => {
    // Filter shipments based on search term
    if (searchTerm.trim() === '') {
      setFilteredShipments(shipments);
    } else {
      const filtered = shipments.filter(shipment =>
        shipment.trackingNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        shipment.customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        shipment.customer.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredShipments(filtered);
    }
  }, [searchTerm, shipments]);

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

  const handleRefresh = () => {
    setLoading(true);
    // Simulate refresh
    setTimeout(() => {
      setLoading(false);
    }, 1000);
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
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
          All Shipments
        </Typography>
        <Button
          variant="outlined"
          startIcon={<Refresh />}
          onClick={handleRefresh}
          disabled={loading}
        >
          Refresh
        </Button>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={2.4}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h6" color="primary">
                {shipments.length}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Total
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={2.4}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h6" color="info.main">
                {shipments.filter(s => s.status === 'in_transit').length}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                In Transit
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={2.4}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h6" color="success.main">
                {shipments.filter(s => s.status === 'delivered').length}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Delivered
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={2.4}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h6" color="warning.main">
                {shipments.filter(s => s.status === 'out_for_delivery').length}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Out for Delivery
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={2.4}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h6" color="error.main">
                {shipments.filter(s => s.status === 'exception').length}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Exceptions
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Search and Filter */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <TextField
          fullWidth
          label="Search Shipments"
          variant="outlined"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by tracking number, customer name, or email"
          InputProps={{
            startAdornment: <Search sx={{ mr: 1, color: 'action.active' }} />
          }}
        />
      </Paper>

      {/* Shipments Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 600 }}>Tracking Number</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Customer</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Route</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>Created</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>AI Estimated Delivery</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredShipments.map((shipment) => (
              <TableRow 
                key={shipment._id}
                sx={{ 
                  '&:hover': { backgroundColor: 'action.hover' },
                  cursor: 'pointer'
                }}
                role="button"
                tabIndex={0}
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); navigate(`/tracking/${shipment.trackingNumber}`); }}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); navigate(`/tracking/${shipment.trackingNumber}`); } }}
              >
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <LocalShipping sx={{ mr: 1, color: 'primary.main' }} />
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {shipment.trackingNumber}
                    </Typography>
                  </Box>
                </TableCell>
                
                <TableCell>
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {shipment.customer.name}
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      {shipment.customer.email}
                    </Typography>
                  </Box>
                </TableCell>
                
                <TableCell>
                  <Box>
                    <Typography variant="body2">
                      {shipment.origin.address}
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      → {shipment.destination.address}
                    </Typography>
                  </Box>
                </TableCell>
                
                <TableCell>
                  <Chip
                    label={shipment.status.replace('_', ' ').toUpperCase()}
                    color={getStatusColor(shipment.status)}
                    size="small"
                  />
                </TableCell>
                
                <TableCell>
                  <Typography variant="body2">
                    {new Date(shipment.createdAt).toLocaleDateString()}
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    {new Date(shipment.createdAt).toLocaleTimeString()}
                  </Typography>
                </TableCell>
                
                <TableCell>
                  <Box>
                    <Typography variant="body2" color="primary">
                      {(shipment.estimatedDelivery?.aiPrediction?.estimatedDeliveryTime || shipment.estimatedDelivery?.aiPredicted) ?
                        new Date(shipment.estimatedDelivery?.aiPrediction?.estimatedDeliveryTime || shipment.estimatedDelivery?.aiPredicted).toLocaleString()
                        : '—'
                      }
                    </Typography>
                    <Typography variant="caption" color="textSecondary" sx={{ display: 'block' }}>
                      🤖 AI Predicted
                    </Typography>
                    {shipment.estimatedDelivery?.aiPrediction?.confidenceScore != null && (
                      <Typography variant="caption" color="textSecondary">
                        Confidence: {typeof shipment.estimatedDelivery.aiPrediction.confidenceScore === 'number' && shipment.estimatedDelivery.aiPrediction.confidenceScore <= 1 ? Math.round(shipment.estimatedDelivery.aiPrediction.confidenceScore * 100) + '%' : String(shipment.estimatedDelivery.aiPrediction.confidenceScore)}
                      </Typography>
                    )}
                    {shipment.estimatedDelivery?.aiPrediction?.delayProbability != null && (
                      <Typography variant="caption" color="textSecondary">
                        Delay Prob: {typeof shipment.estimatedDelivery.aiPrediction.delayProbability === 'number' && shipment.estimatedDelivery.aiPrediction.delayProbability <= 1 ? Math.round(shipment.estimatedDelivery.aiPrediction.delayProbability * 100) + '%' : String(shipment.estimatedDelivery.aiPrediction.delayProbability)}
                      </Typography>
                    )}
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {filteredShipments.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="h6" color="textSecondary">
            No shipments found
          </Typography>
          <Typography variant="body2" color="textSecondary">
            {searchTerm ? 'Try adjusting your search terms' : 'No shipments available'}
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default ShipmentList;