const axios = require('axios');

async function run() {
  try {
    const payload = {
      customer: { name: 'Test User', email: 'test@example.com', phone: '555-0100' },
      origin: { address: '1600 Amphitheatre Parkway, Mountain View, CA' },
      destination: { address: '1 Infinite Loop, Cupertino, CA' },
      package: { weight: 1.2 },
      service: { type: 'standard' }
    };

    const res = await axios.post('http://localhost:5000/api/shipments', payload, { timeout: 20000 });
    console.log('Status:', res.status);
    console.dir(res.data, { depth: 4 });
  } catch (err) {
    console.error('Request failed', err?.response?.data || err.message || err);
  }
}

run();
