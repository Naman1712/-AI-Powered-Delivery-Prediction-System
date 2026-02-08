const mongoose = require('mongoose');

const shipmentSchema = new mongoose.Schema({
    trackingNumber: {
        type: String,
        unique: true,
        index: true,
        default: function() {
            return 'ADP' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();
        }
    },
    customer: {
        name: { type: String, required: true },
        email: { type: String, required: true },
        phone: { type: String, required: true }
    },
    origin: {
        address: { type: String, required: true },
        coordinates: {
            latitude: { type: Number },
            longitude: { type: Number }
        },
        zipCode: String
    },
    destination: {
        address: { type: String, required: true },
        coordinates: {
            latitude: { type: Number },
            longitude: { type: Number }
        },
        zipCode: String
    },
    package: {
        weight: { type: Number, required: true }, // in kg
        dimensions: {
            length: Number,
            width: Number,
            height: Number
        },
        value: Number,
        description: String
    },
    service: {
        type: { type: String, enum: ['standard', 'express', 'overnight'], default: 'standard' },
        priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' }
    },
    status: {
        type: String,
        enum: ['created', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered', 'exception'],
        default: 'created'
    },
    estimatedDelivery: {
        original: Date,
        updated: Date,
        aiPredicted: Date,
        aiPrediction: {
            estimatedDeliveryTime: Date,
            confidenceScore: Number,
            delayProbability: Number,
            factors: [String],
            reasoning: String,
            distance: Number,
            baseTime: Number,
            tokensUsed: Number
        }
    },
    actualDelivery: Date,
    driver: {
        name: String,
        phone: String,
        vehicleId: String
    },
    cost: {
        base: Number,
        fuel: Number,
        total: Number
    },
    weatherConditions: {
        temperature: Number,
        conditions: String,
        visibility: Number
    },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

// Generate unique tracking number
shipmentSchema.pre('save', function(next) {
    // Ensure updatedAt is always set
    this.updatedAt = Date.now();
    next();
});

// Indexes for efficient queries
shipmentSchema.index({ 'customer.email': 1 });
shipmentSchema.index({ status: 1 });
shipmentSchema.index({ createdAt: -1 });
// Use indexes on latitude/longitude fields if needed, but avoid incorrect 2dsphere on nested objects
shipmentSchema.index({ 'origin.coordinates.latitude': 1, 'origin.coordinates.longitude': 1 });
shipmentSchema.index({ 'destination.coordinates.latitude': 1, 'destination.coordinates.longitude': 1 });

module.exports = mongoose.model('Shipment', shipmentSchema);