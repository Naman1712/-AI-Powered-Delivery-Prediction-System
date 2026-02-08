const { OpenAI } = require('openai');
const geolib = require('geolib');
const moment = require('moment');

class AIService {
    constructor() {
    this.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY || undefined });
    this.model = process.env.OPENAI_MODEL || 'gpt-4';
    }

    async predictDeliveryTime(shipmentData) {
        try {
            const { origin, destination, package: pkg, service, weatherConditions } = shipmentData;

            // If coordinates missing, fall back early
            if (!origin?.coordinates?.latitude || !origin?.coordinates?.longitude || !destination?.coordinates?.latitude || !destination?.coordinates?.longitude) {
                return {
                    success: false,
                    error: 'Coordinates missing',
                    fallbackPrediction: this.getFallbackPrediction(shipmentData)
                };
            }

            // Calculate base distance and travel time
            const distance = geolib.getDistance(
                { latitude: origin.coordinates.latitude, longitude: origin.coordinates.longitude },
                { latitude: destination.coordinates.latitude, longitude: destination.coordinates.longitude }
            ) / 1000; // Convert to km

            const baseTime = this.calculateBaseDeliveryTime(distance, service?.type);

            // Prepare AI prompt with comprehensive context
            const prompt = `
            As a logistics AI expert, predict the accurate delivery time for a shipment with these details:
            
            SHIPMENT DETAILS:
            - Distance: ${distance.toFixed(2)} km
            - Service Type: ${service.type}
            - Package Weight: ${pkg.weight} kg
            - Package Dimensions: ${pkg.dimensions?.length || 'N/A'}x${pkg.dimensions?.width || 'N/A'}x${pkg.dimensions?.height || 'N/A'} cm
            
            ROUTE INFORMATION:
            - Origin: ${origin.address}
            - Destination: ${destination.address}
            - Base Travel Time: ${baseTime} hours
            
            EXTERNAL FACTORS:
            - Weather: ${weatherConditions?.conditions || 'Clear'}
            - Temperature: ${weatherConditions?.temperature || 'N/A'}°C
            - Visibility: ${weatherConditions?.visibility || 'Good'}
            - Current Time: ${moment().format('YYYY-MM-DD HH:mm:ss')}
            
            Consider these factors:
            1. Traffic patterns for current time and route
            2. Weather impact on delivery speed
            3. Package handling requirements
            4. Service level commitments
            5. Potential delays (sorting, loading, etc.)
            
            Provide your response as JSON:
            {
                "estimatedDeliveryTime": "YYYY-MM-DD HH:mm:ss",
                "confidenceScore": 0.85,
                "delayProbability": 0.15,
                "factors": ["traffic", "weather", "distance"],
                "reasoning": "Detailed explanation of prediction"
            }
            `;

            // If API key is missing, return fallback quickly
            if (!process.env.OPENAI_API_KEY) {
                return {
                    success: false,
                    error: 'OpenAI API key not set',
                    fallbackPrediction: this.getFallbackPrediction(shipmentData)
                };
            }

            const response = await this.openai.chat.completions.create({
                model: this.model,
                messages: [
                    { role: 'system', content: 'You are an expert logistics AI that provides accurate delivery time predictions based on multiple factors.' },
                    { role: 'user', content: prompt }
                ],
                temperature: 0.3,
                max_tokens: 1000
            });

            // Guard against unexpected response shapes
            const content = response?.choices?.[0]?.message?.content || null;
            let aiResponse = null;
            try {
                aiResponse = content ? JSON.parse(content) : null;
            } catch (parseErr) {
                console.warn('AI response parse error, falling back to raw content', parseErr);
                aiResponse = { estimatedDeliveryTime: null, confidenceScore: 0.5, delayProbability: 0.3, factors: [], reasoning: content };
            }

            return {
                success: true,
                prediction: {
                    ...aiResponse,
                    distance,
                    baseTime,
                    tokensUsed: response?.usage?.total_tokens || 0
                }
            };

        } catch (error) {
            console.error('AI Prediction Error:', error);
            return {
                success: false,
                error: error.message,
                fallbackPrediction: this.getFallbackPrediction(shipmentData)
            };
        }
    }

    calculateBaseDeliveryTime(distance, serviceType) {
        // Base calculation for different service types
        const speedByService = {
            'standard': 45,    // km/h average including stops
            'express': 65,     // km/h faster routing
            'overnight': 80    // km/h priority handling
        };

        const speed = speedByService[serviceType] || 45;
        return Math.max(1, distance / speed); // Minimum 1 hour
    }

    getFallbackPrediction(shipmentData) {
        // If coordinates are available, calculate distance; otherwise use a conservative default
        let distance = 50; // default km
        try {
            if (shipmentData?.origin?.coordinates?.latitude != null && shipmentData?.origin?.coordinates?.longitude != null && shipmentData?.destination?.coordinates?.latitude != null && shipmentData?.destination?.coordinates?.longitude != null) {
                distance = geolib.getDistance(
                    { latitude: shipmentData.origin.coordinates.latitude, longitude: shipmentData.origin.coordinates.longitude },
                    { latitude: shipmentData.destination.coordinates.latitude, longitude: shipmentData.destination.coordinates.longitude }
                ) / 1000;
            }
        } catch (err) {
            console.warn('Fallback distance calculation failed, using default distance', err?.message || err);
            distance = 50;
        }

        const serviceType = shipmentData?.service?.type || 'standard';
        const baseTime = this.calculateBaseDeliveryTime(distance, serviceType);
        const deliveryTime = moment().add(Math.ceil(baseTime), 'hours');

        return {
            estimatedDeliveryTime: deliveryTime.format('YYYY-MM-DD HH:mm:ss'),
            confidenceScore: 0.6,
            delayProbability: 0.3,
            factors: ['distance', 'service_type'],
            reasoning: 'Fallback prediction based on distance and service type'
        };
    }

    async analyzeDelayRisk(shipmentData, trackingHistory) {
        try {
            const prompt = `
            Analyze the delay risk for this shipment:
            
            CURRENT STATUS: ${shipmentData.status}
            ESTIMATED DELIVERY: ${shipmentData.estimatedDelivery.aiPredicted}
            CURRENT TIME: ${moment().format('YYYY-MM-DD HH:mm:ss')}
            
            TRACKING HISTORY:
            ${trackingHistory.map(event => 
                `- ${event.timestamp}: ${event.event} at ${event.location?.address || 'Unknown'}`
            ).join('\n')}
            
            Assess delay risk factors and provide JSON response:
            {
                "riskLevel": "low|medium|high",
                "delayProbability": 0.25,
                "potentialDelay": "2 hours",
                "riskFactors": ["weather", "traffic"],
                "recommendations": ["Update customer", "Reschedule if needed"]
            }
            `;

            const response = await this.openai.chat.completions.create({
                model: this.model,
                messages: [
                    {
                        role: "system", 
                        content: "You are a logistics risk analysis expert."
                    },
                    {
                        role: "user",
                        content: prompt
                    }
                ],
                temperature: 0.2,
                max_tokens: 500
            });

            return {
                success: true,
                riskAnalysis: JSON.parse(response.choices[0].message.content),
                tokensUsed: response.usage.total_tokens
            };

        } catch (error) {
            console.error('Risk Analysis Error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    async generateCustomerUpdate(shipmentData, trackingEvent) {
        try {
            const prompt = `
            Generate a friendly customer update message for this shipment event:
            
            CUSTOMER: ${shipmentData.customer.name}
            TRACKING: ${shipmentData.trackingNumber}
            EVENT: ${trackingEvent.event}
            LOCATION: ${trackingEvent.location?.address || 'Processing facility'}
            ESTIMATED DELIVERY: ${shipmentData.estimatedDelivery.aiPredicted}
            
            Create a professional but friendly message that:
            1. Informs about the current status
            2. Provides estimated delivery time
            3. Includes next steps if needed
            4. Maintains positive tone
            
            Keep it under 160 characters for SMS compatibility.
            `;

            const response = await this.openai.chat.completions.create({
                model: this.model,
                messages: [
                    {
                        role: "system",
                        content: "You are a customer service communication expert for logistics companies."
                    },
                    {
                        role: "user",
                        content: prompt
                    }
                ],
                temperature: 0.4,
                max_tokens: 200
            });

            return {
                success: true,
                message: response.choices[0].message.content.trim(),
                tokensUsed: response.usage.total_tokens
            };

        } catch (error) {
            console.error('Message Generation Error:', error);
            return {
                success: false,
                error: error.message,
                fallbackMessage: `Hi ${shipmentData.customer.name}! Your package ${shipmentData.trackingNumber} is ${trackingEvent.event.replace('_', ' ')}. Estimated delivery: ${moment(shipmentData.estimatedDelivery.aiPredicted).format('MMM D, h:mm A')}`
            };
        }
    }

    async generateRouteOptimization(shipments) {
        try {
            const prompt = `
            Optimize delivery routes for these shipments:
            
            SHIPMENTS:
            ${shipments.map((s, i) => 
                `${i+1}. ${s.trackingNumber}: ${s.origin.address} → ${s.destination.address}`
            ).join('\n')}
            
            Provide optimized routing considering:
            1. Geographic proximity
            2. Traffic patterns
            3. Delivery time windows
            4. Vehicle capacity
            
            Return JSON with optimized sequence and estimated times.
            `;

            const response = await this.openai.chat.completions.create({
                model: this.model,
                messages: [
                    {
                        role: "system",
                        content: "You are a logistics optimization expert."
                    },
                    {
                        role: "user",
                        content: prompt
                    }
                ],
                temperature: 0.3,
                max_tokens: 1000
            });

            return {
                success: true,
                optimization: JSON.parse(response.choices[0].message.content),
                tokensUsed: response.usage.total_tokens
            };

        } catch (error) {
            console.error('Route Optimization Error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }
}

module.exports = new AIService();