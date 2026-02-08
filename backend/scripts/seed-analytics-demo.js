require('dotenv').config();
const mongoose = require('mongoose');
const Shipment = require('../src/models/shipment-model');

const MONGO = process.env.MONGODB_URI;
if (!MONGO) {
  console.error('MONGODB_URI not set in environment. Aborting.');
  process.exit(1);
}

async function connect() {
  await mongoose.connect(MONGO, { useNewUrlParser: true, useUnifiedTopology: true });
}

function randBetween(min, max) { return Math.random() * (max - min) + min; }

async function seed() {
  await connect();
  console.log('Connected to MongoDB; seeding demo analytics data...');

  const now = new Date();
  const services = ['standard', 'express', 'overnight'];
  const factorsPool = [['distance'], ['weather'], ['traffic'], ['distance','traffic'], ['service_type']];

  const created = [];
  for (let dayOffset = 6; dayOffset >= 0; dayOffset--) {
    const perDay = Math.floor(randBetween(1, 4)); // 1-3 shipments per day
    for (let i = 0; i < perDay; i++) {
      const createdAt = new Date(now.getTime() - (dayOffset * 24*60*60*1000));
      // set created time around 9am + random hours
      createdAt.setUTCHours(9 + Math.floor(randBetween(0,6)), Math.floor(randBetween(0,60)), 0, 0);

      const service = services[Math.floor(randBetween(0, services.length))];
      const baseHours = service === 'standard' ? 48 : service === 'express' ? 24 : 12;
      const predictedOffsetHours = baseHours + Math.floor(randBetween(-6, 12));
      const predicted = new Date(createdAt.getTime() + predictedOffsetHours * 60*60*1000);

      // actual is predicted plus some error (-3 to +8 hours)
      const errorHours = Math.floor(randBetween(-3, 8));
      const actual = new Date(predicted.getTime() + errorHours * 60*60*1000);

      const doc = new Shipment({
        customer: { name: `Demo User ${dayOffset}-${i}`, email: `demo${dayOffset}${i}@example.com`, phone: '555-0000' },
        origin: { address: 'Origin Address' },
        destination: { address: 'Destination Address' },
        package: { weight: Number(randBetween(0.5, 10).toFixed(2)) },
        service: { type: service },
        status: 'delivered',
        createdAt,
        updatedAt: actual,
        actualDelivery: actual,
        estimatedDelivery: {
          aiPredicted: predicted,
          aiPrediction: {
            estimatedDeliveryTime: predicted,
            confidenceScore: Number((randBetween(0.7, 0.95)).toFixed(2)),
            delayProbability: Number((randBetween(0.05, 0.35)).toFixed(2)),
            factors: factorsPool[Math.floor(randBetween(0, factorsPool.length))],
            reasoning: 'Demo seeded prediction',
            distance: Number(randBetween(5, 120).toFixed(1)),
            baseTime: baseHours,
            tokensUsed: Math.floor(randBetween(50, 300))
          }
        }
      });

      created.push(await doc.save());
    }
  }

  console.log(`Seeded ${created.length} demo shipments.`);
  await mongoose.disconnect();
  console.log('Done.');
}

seed().catch(err => {
  console.error('Seeding failed', err);
  process.exit(1);
});
