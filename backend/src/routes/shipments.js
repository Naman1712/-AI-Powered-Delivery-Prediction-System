const express = require('express');
const router = express.Router();
const Shipment = require('../models/shipment-model');
const aiService = require('../services/ai-service');
const geocode = require('../services/geocode-service');

// GET /api/shipments - list shipments (with optional search)
router.get('/', async (req, res) => {
  try {
    const q = req.query.q || '';
    const filter = {};
    if (q) {
      const re = new RegExp(q, 'i');
      filter.$or = [ { trackingNumber: re }, { 'customer.name': re }, { 'customer.email': re } ];
    }

    const shipments = await Shipment.find(filter).sort({ createdAt: -1 }).limit(200).lean();
    res.json({ success: true, shipments });
  } catch (err) {
    console.error('Error fetching shipments', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/shipments - create a shipment
router.post('/', async (req, res) => {
  try {
    const payload = req.body;

    // Basic validation
    if (!payload.customer || !payload.origin || !payload.destination || !payload.package) {
      return res.status(400).json({ success: false, error: 'Missing required shipment fields' });
    }

    // Create model instance
    const shipment = new Shipment({
      customer: payload.customer,
      origin: payload.origin,
      destination: payload.destination,
      package: payload.package,
      service: payload.service || { type: 'standard', priority: 'medium' }
    });

    // If coordinates are missing, try forward-geocoding using Nominatim (best-effort)
    try {
      if ((!payload.origin?.coordinates?.latitude || !payload.origin?.coordinates?.longitude) && payload.origin?.address) {
        const g = await geocode.forwardGeocode(payload.origin.address);
        if (g) {
          shipment.origin = shipment.origin || {};
          shipment.origin.coordinates = {
            latitude: g.latitude,
            longitude: g.longitude
          };
        }
      }

      if ((!payload.destination?.coordinates?.latitude || !payload.destination?.coordinates?.longitude) && payload.destination?.address) {
        const g2 = await geocode.forwardGeocode(payload.destination.address);
        if (g2) {
          shipment.destination = shipment.destination || {};
          shipment.destination.coordinates = {
            latitude: g2.latitude,
            longitude: g2.longitude
          };
        }
      }

      // Attempt AI prediction (non-blocking if AI not configured)
      try {
      const aiResult = await aiService.predictDeliveryTime(shipment);
      // If AI returned a structured prediction, use it
      if (aiResult && aiResult.success && aiResult.prediction) {
        shipment.estimatedDelivery = shipment.estimatedDelivery || {};
        // Backward-compatible timestamp field
        shipment.estimatedDelivery.aiPredicted = aiResult.prediction.estimatedDeliveryTime || aiResult.prediction.estimatedDelivery || null;
        // Store structured prediction metadata
        shipment.estimatedDelivery.aiPrediction = {
          estimatedDeliveryTime: aiResult.prediction.estimatedDeliveryTime || aiResult.prediction.estimatedDelivery || null,
          confidenceScore: aiResult.prediction.confidenceScore || aiResult.prediction.confidence || null,
          delayProbability: aiResult.prediction.delayProbability || null,
          factors: aiResult.prediction.factors || [],
          reasoning: aiResult.prediction.reasoning || null,
          distance: aiResult.prediction.distance || null,
          baseTime: aiResult.prediction.baseTime || null,
          tokensUsed: aiResult.prediction.tokensUsed || null
        };
      } else if (aiResult && aiResult.fallbackPrediction) {
        // If AI service returned a fallback (e.g., missing coords or missing API key), persist it so frontend can show an estimated delivery
        shipment.estimatedDelivery = shipment.estimatedDelivery || {};
        const fp = aiResult.fallbackPrediction;
        // Accept string timestamp from fallback and let mongoose convert; also keep structured fields
        shipment.estimatedDelivery.aiPredicted = fp.estimatedDeliveryTime || fp.estimatedDelivery || null;
        shipment.estimatedDelivery.aiPrediction = {
          estimatedDeliveryTime: fp.estimatedDeliveryTime || fp.estimatedDelivery || null,
          confidenceScore: fp.confidenceScore ?? null,
          delayProbability: fp.delayProbability ?? null,
          factors: fp.factors || [],
          reasoning: fp.reasoning || null,
          distance: fp.distance || null,
          baseTime: fp.baseTime || null,
          tokensUsed: fp.tokensUsed || null
        };
      }
      } catch (aiErr) {
        console.warn('AI prediction failed', aiErr.message || aiErr);
      }
    } catch (geoErr) {
      console.warn('Geocoding step failed', geoErr?.message || geoErr);
      // continue and let AI service handle missing coordinates (it will fallback)
      try {
        const aiResult = await aiService.predictDeliveryTime(shipment);
        if (aiResult && aiResult.success && aiResult.prediction) {
          shipment.estimatedDelivery = shipment.estimatedDelivery || {};
          shipment.estimatedDelivery.aiPredicted = aiResult.prediction.estimatedDeliveryTime || aiResult.prediction.estimatedDelivery || null;
          shipment.estimatedDelivery.aiPrediction = {
            estimatedDeliveryTime: aiResult.prediction.estimatedDeliveryTime || aiResult.prediction.estimatedDelivery || null,
            confidenceScore: aiResult.prediction.confidenceScore || aiResult.prediction.confidence || null,
            delayProbability: aiResult.prediction.delayProbability || null,
            factors: aiResult.prediction.factors || [],
            reasoning: aiResult.prediction.reasoning || null,
            distance: aiResult.prediction.distance || null,
            baseTime: aiResult.prediction.baseTime || null,
            tokensUsed: aiResult.prediction.tokensUsed || null
          };
        } else if (aiResult && aiResult.fallbackPrediction) {
          const fp = aiResult.fallbackPrediction;
          shipment.estimatedDelivery = shipment.estimatedDelivery || {};
          shipment.estimatedDelivery.aiPredicted = fp.estimatedDeliveryTime || fp.estimatedDelivery || null;
          shipment.estimatedDelivery.aiPrediction = {
            estimatedDeliveryTime: fp.estimatedDeliveryTime || fp.estimatedDelivery || null,
            confidenceScore: fp.confidenceScore ?? null,
            delayProbability: fp.delayProbability ?? null,
            factors: fp.factors || [],
            reasoning: fp.reasoning || null,
            distance: fp.distance || null,
            baseTime: fp.baseTime || null,
            tokensUsed: fp.tokensUsed || null
          };
        }
      } catch (aiErr2) {
        console.warn('AI prediction after geocode error failed', aiErr2?.message || aiErr2);
      }
    }

    await shipment.save();
    res.status(201).json({ success: true, shipment });
  } catch (err) {
    console.error('Error creating shipment', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/shipments/:trackingNumber - get by tracking number
router.get('/:trackingNumber', async (req, res) => {
  try {
    const tracking = req.params.trackingNumber;
    const shipment = await Shipment.findOne({ trackingNumber: tracking }).lean();
    if (!shipment) return res.status(404).json({ success: false, error: 'Shipment not found' });
    res.json({ success: true, shipment });
  } catch (err) {
    console.error('Error fetching shipment', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
