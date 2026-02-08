import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  Stepper,
  Step,
  StepLabel,
  Chip
} from '@mui/material';
import { Search, Timeline, CheckCircle } from '@mui/icons-material';

const TrackingPage = () => {
  const [trackingNumber, setTrackingNumber] = useState('');
  const [trackingData, setTrackingData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Derived AI prediction fields (use structured aiPrediction first, fall back to legacy aiPredicted)
  const aiPredTime = trackingData?.shipment?.estimatedDelivery?.aiPrediction?.estimatedDeliveryTime || trackingData?.shipment?.estimatedDelivery?.aiPredicted || null;
  const aiConfidence = trackingData?.shipment?.estimatedDelivery?.aiPrediction?.confidenceScore ?? null;
  const aiDelayProb = trackingData?.shipment?.estimatedDelivery?.aiPrediction?.delayProbability ?? null;

  const handleTrackShipment = async () => {
    if (!trackingNumber.trim()) {
      setError('Please enter a tracking number');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/shipments/${encodeURIComponent(trackingNumber)}`);
      const data = await res.json();
      if (data && data.success && data.shipment) {
        // For now, build a minimal tracking object
        setTrackingData({
          trackingNumber: data.shipment.trackingNumber,
          shipment: data.shipment,
          trackingEvents: data.shipment.trackingEvents || []
        });
      } else {
        setError('Tracking number not found. Try: ADP1693456789ABC');
        setTrackingData(null);
      }
    } catch (err) {
      console.error('Tracking API error', err);
      setError('Failed to retrieve tracking info');
      setTrackingData(null);
    } finally {
      setLoading(false);
    }
  };

  const getStepStatus = (eventName) => {
    const statusMap = {
      'shipment_created': 0,
      'picked_up': 1,
      'in_transit': 2,
      'out_for_delivery': 3,
      'delivered': 4
    };
    return statusMap[eventName] || 0;
  };

  const steps = [
    'Created',
    'Picked Up',
    'In Transit',
    'Out for Delivery',
    'Delivered'
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" component="h1" sx={{ fontWeight: 600, mb: 3 }}>
        Package Tracking
      </Typography>

      {/* Search Section */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Track Your Shipment
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <TextField
            fullWidth
            label="Enter Tracking Number"
            variant="outlined"
            value={trackingNumber}
            onChange={(e) => setTrackingNumber(e.target.value)}
            placeholder="e.g., ADP1693456789ABC"
            onKeyPress={(e) => e.key === 'Enter' && handleTrackShipment()}
          />
          <Button
            variant="contained"
            onClick={handleTrackShipment}
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} /> : <Search />}
            sx={{ minWidth: 120 }}
          >
            {loading ? 'Tracking...' : 'Track'}
          </Button>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </Paper>

      {/* Tracking Results */}
      {trackingData && (
        <Box>
          {/* Shipment Overview */}
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Shipment Details
            </Typography>
            
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Box>
                <Typography variant="subtitle2" color="textSecondary">
                  Tracking Number
                </Typography>
                <Typography variant="h6">
                  {trackingData.trackingNumber}
                </Typography>
              </Box>
              
              <Chip
                label={trackingData.shipment.status.replace('_', ' ').toUpperCase()}
                color="primary"
                icon={<Timeline />}
              />
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Box>
                <Typography variant="subtitle2" color="textSecondary">
                  From
                </Typography>
                <Typography>{trackingData.shipment.origin.address}</Typography>
              </Box>
              
              <Box>
                <Typography variant="subtitle2" color="textSecondary">
                  To
                </Typography>
                <Typography>{trackingData.shipment.destination.address}</Typography>
              </Box>
              
              <Box>
                <Typography variant="subtitle2" color="textSecondary">
                  AI Estimated Delivery
                </Typography>
                <Typography>
                  {aiPredTime ? new Date(aiPredTime).toLocaleDateString() : '—'}
                </Typography>
                {(aiConfidence != null || aiDelayProb != null) && (
                  <Box sx={{ mt: 1 }}>
                    {aiConfidence != null && (
                      <Typography variant="caption" color="textSecondary" sx={{ display: 'block' }}>
                        Confidence: {typeof aiConfidence === 'number' && aiConfidence <= 1 ? Math.round(aiConfidence * 100) + '%' : String(aiConfidence)}
                      </Typography>
                    )}
                    {aiDelayProb != null && (
                      <Typography variant="caption" color="textSecondary" sx={{ display: 'block' }}>
                        Delay Probability: {typeof aiDelayProb === 'number' && aiDelayProb <= 1 ? Math.round(aiDelayProb * 100) + '%' : String(aiDelayProb)}
                      </Typography>
                    )}
                  </Box>
                )}
              </Box>
            </Box>

            <Alert severity="info">
              🤖 AI Analysis: Package is on schedule with 92% delivery confidence based on current traffic and weather conditions.
            </Alert>
          </Paper>

          {/* Progress Stepper */}
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" sx={{ mb: 3 }}>
              Shipment Progress
            </Typography>
            
            <Stepper 
              activeStep={getStepStatus(trackingData.shipment.status)} 
              alternativeLabel
            >
              {steps.map((label, index) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </Paper>

          {/* Tracking History */}
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Tracking History
            </Typography>
            
            {trackingData.trackingEvents.map((event, index) => (
              <Card key={index} sx={{ mb: 2 }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                        {event.description}
                      </Typography>
                      <Typography variant="body2" color="textSecondary">
                        {event.location?.address}
                      </Typography>
                    </Box>
                    
                    <Box sx={{ textAlign: 'right' }}>
                      <Typography variant="body2">
                        {new Date(event.timestamp).toLocaleDateString()}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {new Date(event.timestamp).toLocaleTimeString()}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </Paper>
        </Box>
      )}

      {/* Demo Instructions */}
      {!trackingData && !loading && (
        <Paper sx={{ p: 3, backgroundColor: '#f5f5f5' }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Demo Instructions
          </Typography>
          <Typography variant="body1" sx={{ mb: 1 }}>
            Try tracking with this sample number: <strong>ADP1693456789ABC</strong>
          </Typography>
          <Typography variant="body2" color="textSecondary">
            This demo shows AI-powered delivery predictions and real-time tracking capabilities.
          </Typography>
        </Paper>
      )}
    </Box>
  );
};

export default TrackingPage;