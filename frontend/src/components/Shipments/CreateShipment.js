import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  Alert,
  CircularProgress,
  MenuItem,
  Card,
  CardContent
} from '@mui/material';
import { Add, SmartToy } from '@mui/icons-material';
import axios from 'axios';

const CreateShipment = () => {
  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    originAddress: '',
    destinationAddress: '',
    packageWeight: '',
    packageDescription: '',
    serviceType: 'standard'
  });
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [aiPrediction, setAiPrediction] = useState(null);
  const [errors, setErrors] = useState({});

  const serviceTypes = [
    { value: 'standard', label: 'Standard (3-5 days)' },
    { value: 'express', label: 'Express (1-2 days)' },
    { value: 'overnight', label: 'Overnight' }
  ];

  const handleInputChange = (field) => (event) => {
    setFormData({
      ...formData,
      [field]: event.target.value
    });
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors({
        ...errors,
        [field]: ''
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.customerName.trim()) newErrors.customerName = 'Customer name is required';
    if (!formData.customerEmail.trim()) newErrors.customerEmail = 'Email is required';
    if (!formData.customerPhone.trim()) newErrors.customerPhone = 'Phone is required';
    if (!formData.originAddress.trim()) newErrors.originAddress = 'Origin address is required';
    if (!formData.destinationAddress.trim()) newErrors.destinationAddress = 'Destination address is required';
    if (!formData.packageWeight.trim()) newErrors.packageWeight = 'Package weight is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const generateAIPrediction = () => {
    // Simulate AI prediction
    const baseHours = {
      'standard': 72,
      'express': 24,
      'overnight': 12
    };
    
    const estimatedHours = baseHours[formData.serviceType] + Math.random() * 6;
    const deliveryDate = new Date(Date.now() + estimatedHours * 60 * 60 * 1000);
    
    return {
      estimatedDelivery: deliveryDate.toLocaleString(),
      confidence: (85 + Math.random() * 10).toFixed(1),
      factors: ['distance', 'traffic', 'weather'],
      cost: (15 + parseFloat(formData.packageWeight || 0) * 2.5).toFixed(2)
    };
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const payload = {
        customer: { name: formData.customerName, email: formData.customerEmail, phone: formData.customerPhone },
        origin: { address: formData.originAddress },
        destination: { address: formData.destinationAddress },
        package: { weight: formData.packageWeight, description: formData.packageDescription },
        service: { type: formData.serviceType }
      };

      const res = await axios.post('/api/shipments', payload);
      if (res.data && res.data.success) {
        setSuccess(true);
        const created = res.data.shipment;
        if (created.estimatedDelivery) {
          const api = created.estimatedDelivery.aiPrediction || {};
          setAiPrediction({
            estimatedDelivery: api.estimatedDeliveryTime || created.estimatedDelivery.aiPredicted || null,
            confidence: api.confidenceScore != null ? (api.confidenceScore <= 1 ? Math.round(api.confidenceScore * 100) : api.confidenceScore) : null,
            delayProbability: api.delayProbability != null ? (api.delayProbability <= 1 ? Math.round(api.delayProbability * 100) : api.delayProbability) : null,
            reasoning: api.reasoning || null,
            cost: api.cost || null
          });
        }

        // reset after short delay
        setTimeout(() => {
          setFormData({
            customerName: '',
            customerEmail: '',
            customerPhone: '',
            originAddress: '',
            destinationAddress: '',
            packageWeight: '',
            packageDescription: '',
            serviceType: 'standard'
          });
          setSuccess(false);
          setAiPrediction(null);
        }, 5000);
      }
    } catch (err) {
      console.error('Failed to create shipment', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" component="h1" sx={{ fontWeight: 600, mb: 3 }}>
        Create New Shipment
      </Typography>

      {success && (
        <Alert severity="success" sx={{ mb: 3 }}>
          🎉 Shipment created successfully! Tracking number: ADP{Date.now()}
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 3 }}>
              Shipment Details
            </Typography>
            
            <form onSubmit={handleSubmit}>
              <Grid container spacing={2}>
                {/* Customer Information */}
                <Grid item xs={12}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                    Customer Information
                  </Typography>
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Customer Name"
                    value={formData.customerName}
                    onChange={handleInputChange('customerName')}
                    error={!!errors.customerName}
                    helperText={errors.customerName}
                    required
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Email"
                    type="email"
                    value={formData.customerEmail}
                    onChange={handleInputChange('customerEmail')}
                    error={!!errors.customerEmail}
                    helperText={errors.customerEmail}
                    required
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Phone Number"
                    value={formData.customerPhone}
                    onChange={handleInputChange('customerPhone')}
                    error={!!errors.customerPhone}
                    helperText={errors.customerPhone}
                    required
                  />
                </Grid>

                {/* Address Information */}
                <Grid item xs={12} sx={{ mt: 2 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                    Address Information
                  </Typography>
                </Grid>
                
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Origin Address"
                    value={formData.originAddress}
                    onChange={handleInputChange('originAddress')}
                    error={!!errors.originAddress}
                    helperText={errors.originAddress}
                    placeholder="e.g., 123 Main St, New York, NY 10001"
                    required
                  />
                </Grid>
                
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Destination Address"
                    value={formData.destinationAddress}
                    onChange={handleInputChange('destinationAddress')}
                    error={!!errors.destinationAddress}
                    helperText={errors.destinationAddress}
                    placeholder="e.g., 456 Oak Ave, Los Angeles, CA 90001"
                    required
                  />
                </Grid>

                {/* Package Information */}
                <Grid item xs={12} sx={{ mt: 2 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                    Package Information
                  </Typography>
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Weight (kg)"
                    type="number"
                    value={formData.packageWeight}
                    onChange={handleInputChange('packageWeight')}
                    error={!!errors.packageWeight}
                    helperText={errors.packageWeight}
                    inputProps={{ min: 0.1, step: 0.1 }}
                    required
                  />
                </Grid>
                
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    select
                    label="Service Type"
                    value={formData.serviceType}
                    onChange={handleInputChange('serviceType')}
                  >
                    {serviceTypes.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Package Description"
                    value={formData.packageDescription}
                    onChange={handleInputChange('packageDescription')}
                    placeholder="e.g., Electronics, Books, Clothing"
                    multiline
                    rows={2}
                  />
                </Grid>

                <Grid item xs={12} sx={{ mt: 2 }}>
                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    disabled={loading}
                    startIcon={loading ? <CircularProgress size={20} /> : <Add />}
                  >
                    {loading ? 'Creating Shipment...' : 'Create Shipment'}
                  </Button>
                </Grid>
              </Grid>
            </form>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          {/* AI Prediction */}
          {aiPrediction && (
            <Paper sx={{ p: 3, mb: 2 }}>
              <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
                <SmartToy sx={{ mr: 1 }} />
                AI Prediction
              </Typography>
              
              <Card sx={{ mb: 2, backgroundColor: '#f5f5f5' }}>
                <CardContent>
                  <Typography variant="subtitle2" color="textSecondary">
                    Estimated Delivery
                  </Typography>
                  <Typography variant="h6">
                    {aiPrediction.estimatedDelivery}
                  </Typography>
                </CardContent>
              </Card>

              <Card sx={{ mb: 2, backgroundColor: '#f5f5f5' }}>
                <CardContent>
                  <Typography variant="subtitle2" color="textSecondary">
                    Confidence Level
                  </Typography>
                  <Typography variant="h6" color="success.main">
                    {aiPrediction.confidence}%
                  </Typography>
                </CardContent>
              </Card>

              <Card sx={{ backgroundColor: '#f5f5f5' }}>
                <CardContent>
                  <Typography variant="subtitle2" color="textSecondary">
                    Estimated Cost
                  </Typography>
                  <Typography variant="h6">
                    ${aiPrediction.cost}
                  </Typography>
                </CardContent>
              </Card>
            </Paper>
          )}

          {/* Features */}
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              AI-Powered Features
            </Typography>
            
            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                🎯 Smart Predictions
              </Typography>
              <Typography variant="body2" color="textSecondary">
                AI analyzes traffic, weather, and historical data for accurate delivery estimates.
              </Typography>
            </Box>

            <Box sx={{ mb: 2 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                📱 Real-time Updates
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Automatic notifications via email and SMS throughout the journey.
              </Typography>
            </Box>

            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                📊 Cost Optimization
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Dynamic pricing based on route efficiency and delivery complexity.
              </Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default CreateShipment;