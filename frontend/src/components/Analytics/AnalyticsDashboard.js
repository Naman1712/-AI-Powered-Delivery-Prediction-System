import {
  TrendingUp,
  Speed,
  AccessTime,
  MonetizationOn
} from '@mui/icons-material';
import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Chip,
  Button,
  Divider,
  Stack
} from '@mui/material';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const AnalyticsDashboard = () => {
  const [analytics, setAnalytics] = useState({
    deliveryAccuracy: 94.5,
    averageDeliveryTime: 18.2,
    customerSatisfaction: 4.8,
    costSavings: 23.7
  });
  
  const [predictions, setPredictions] = useState([]);
  const [timeseries, setTimeseries] = useState([]);
  const [loading, setLoading] = useState(true);

  const hasTimeseriesData = useMemo(() => {
    if (!timeseries || timeseries.length === 0) return false;
    return timeseries.some(t => (t.avgActualDeliveryHours != null) || (t.avgPredictionErrorHours != null));
  }, [timeseries]);

  function fmtNumber(n, dp = 2) {
    if (n == null) return '—';
    return Number(n).toFixed(dp);
  }

  function fmtPercent(n) {
    if (n == null) return '—';
    if (typeof n === 'number' && n <= 1) return Math.round(n * 100) + '%';
    return String(n) + '%';
  }

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/analytics/summary');
        const data = await res.json();
        if (data && data.success) {
          const m = data.metrics || {};
          setAnalytics({
            deliveryAccuracy: m.deliveryAccuracy ?? 0,
            averageDeliveryTime: m.averageDeliveryTime ?? 0,
            customerSatisfaction: m.customerSatisfaction ?? 0,
            costSavings: m.costSavings ?? 0
          });

          const preds = (data.recentPredictions || []).map((p, i) => ({
            id: i + 1,
            trackingNumber: p.trackingNumber,
            predicted: p.predicted ? new Date(p.predicted).toLocaleString() : null,
            actual: p.actual ? new Date(p.actual).toLocaleString() : null,
            accuracy: p.accuracy ?? null,
            factors: p.factors || [],
            confidence: p.confidence ?? null
          }));
          setPredictions(preds);
          setTimeseries(data.timeseries || []);
        }
      } catch (err) {
        console.error('Failed to load analytics data', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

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
        AI Analytics Dashboard
      </Typography>

      {/* Key Metrics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <TrendingUp sx={{ fontSize: 40, color: 'success.main', mr: 2 }} />
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    AI Prediction Accuracy
                  </Typography>
                  <Typography variant="h4">
                    {analytics.deliveryAccuracy != null ? analytics.deliveryAccuracy + '%' : '—'}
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
                <AccessTime sx={{ fontSize: 40, color: 'primary.main', mr: 2 }} />
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Avg. Delivery Time
                  </Typography>
                  <Typography variant="h4">
                    {analytics.averageDeliveryTime != null ? `${fmtNumber(analytics.averageDeliveryTime)}h` : '—'}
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
                <Speed sx={{ fontSize: 40, color: 'warning.main', mr: 2 }} />
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Customer Rating
                  </Typography>
                  <Typography variant="h4">
                    {analytics.customerSatisfaction != null ? `${fmtNumber(analytics.customerSatisfaction,1)}/5` : '—'}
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
                <MonetizationOn sx={{ fontSize: 40, color: 'info.main', mr: 2 }} />
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Cost Reduction
                  </Typography>
                  <Typography variant="h4">
                    {analytics.costSavings != null ? `${fmtNumber(analytics.costSavings,1)}%` : '—'}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* AI Prediction Performance */}
        <Grid item xs={12} lg={8}>
          <Paper sx={{ p: 3, height: 500 }}>
            <Typography variant="h6" sx={{ mb: 3 }}>
              AI Prediction Performance
            </Typography>
            {/* Timeseries chart */}
            <Box sx={{ mb: 3 }}>
              {hasTimeseriesData ? (
                <Line
                  data={{
                    labels: timeseries.map(t => t.day),
                    datasets: [
                      {
                        label: 'Avg Actual Delivery (hrs)',
                        data: timeseries.map(t => t.avgActualDeliveryHours ?? null),
                        borderColor: 'rgba(75,192,192,1)',
                        backgroundColor: 'rgba(75,192,192,0.2)',
                        tension: 0.3
                      },
                      {
                        label: 'Avg Prediction Error (hrs)',
                        data: timeseries.map(t => t.avgPredictionErrorHours ?? null),
                        borderColor: 'rgba(192,75,192,1)',
                        backgroundColor: 'rgba(192,75,192,0.2)',
                        tension: 0.3
                      }
                    ]
                  }}
                  options={{
                    responsive: true,
                    plugins: { legend: { position: 'top' } },
                    scales: { y: { beginAtZero: true } }
                  }}
                />
              ) : (
                <Paper sx={{ p: 2, textAlign: 'center', backgroundColor: '#fafafa' }}>
                  <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
                    Not enough historical deliveries to render timeseries. Create delivered shipments to populate this chart.
                  </Typography>
                  <Button variant="outlined" size="small" onClick={() => window.location.reload()}>Reload</Button>
                </Paper>
              )}
            </Box>
            
            {predictions.length === 0 && (
              <Typography variant="body2" color="textSecondary">No recent predictions available.</Typography>
            )}
            <Stack spacing={2}>
              {predictions.map((prediction) => (
                <Card key={prediction.id}>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, alignItems: 'center' }}>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 600 }} noWrap>
                          {prediction.trackingNumber}
                        </Typography>
                        <Typography variant="body2" color="textSecondary" noWrap>
                          Predicted: {prediction.predicted || '—'}
                        </Typography>
                        <Typography variant="body2" color="textSecondary" noWrap>
                          Actual: {prediction.actual || '—'}
                        </Typography>
                        <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {prediction.factors.length ? prediction.factors.map((factor, index) => (
                            <Chip key={index} label={factor} size="small" />
                          )) : <Typography variant="caption" color="textSecondary">No factors</Typography>}
                        </Box>
                      </Box>

                      <Divider orientation="vertical" flexItem sx={{ mx: 1 }} />

                      <Box sx={{ textAlign: 'center', minWidth: 100 }}>
                        {prediction.accuracy != null ? (
                          <>
                            <Typography variant="h5" color="success.main">
                              {prediction.accuracy}%
                            </Typography>
                            <Typography variant="caption" color="textSecondary">Accuracy</Typography>
                          </>
                        ) : prediction.confidence != null ? (
                          <>
                            <Typography variant="h5" color="success.main">
                              {typeof prediction.confidence === 'number' && prediction.confidence <= 1 ? Math.round(prediction.confidence * 100) + '%' : String(prediction.confidence)}
                            </Typography>
                            <Typography variant="caption" color="textSecondary">Confidence</Typography>
                          </>
                        ) : (
                          <Typography variant="caption" color="textSecondary">—</Typography>
                        )}
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              ))}
            </Stack>
          </Paper>
        </Grid>

        {/* AI Insights */}
        <Grid item xs={12} lg={4}>
          <Paper sx={{ p: 3, height: 500 }}>
            <Typography variant="h6" sx={{ mb: 3 }}>
              AI-Generated Insights
            </Typography>
            
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                🎯 Prediction Optimization
              </Typography>
              <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                AI model accuracy improved by 12% this month through traffic pattern analysis.
              </Typography>
            </Box>

            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                📊 Route Efficiency
              </Typography>
              <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                Identified 3 optimal delivery routes reducing average travel time by 8 minutes.
              </Typography>
            </Box>

            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                ⚠️ Risk Factors
              </Typography>
              <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                Weather conditions account for 23% of delivery delays during peak season.
              </Typography>
            </Box>

            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                💡 Recommendations
              </Typography>
              <Typography variant="body2" color="textSecondary">
                Implement dynamic routing during rush hours to maintain 95%+ accuracy target.
              </Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AnalyticsDashboard;