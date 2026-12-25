// docker run --rm -i --network host -e URL=http://127.0.0.1:8088 grafana/k6 run - < load/shop.js
import http from 'k6/http';
import { check } from 'k6';

const URL = __ENV.URL || 'http://127.0.0.1:8088';

export const options = {
  scenarios: {
    // "arrival rate" keeps sending even when the server is slow, like real customers do.
    browse: { executor: 'constant-arrival-rate', exec: 'browse', rate: 200, timeUnit: '1s', duration: '40s', preAllocatedVUs: 40, maxVUs: 200 },
    order: { executor: 'constant-arrival-rate', exec: 'order', rate: 10, timeUnit: '1s', duration: '40s', preAllocatedVUs: 10, maxVUs: 60 },
    ask: { executor: 'constant-arrival-rate', exec: 'ask', rate: 5, timeUnit: '1s', duration: '40s', preAllocatedVUs: 20, maxVUs: 80 },
  },
  thresholds: {
    'http_req_duration{kind:browse}': ['p(95)<120'],
    'http_req_duration{kind:order}': ['p(95)<150'],
    'http_req_waiting{kind:ask}': ['p(95)<450'],   // waiting = until the first event; run_eval.py measures the first word
    checks: ['rate>0.999'],
  },
  summaryTrendStats: ['med', 'p(95)', 'p(99)', 'max'],
};

export function setup() {
  const reply = http.post(`${URL}/api/v1/auth/login`, JSON.stringify({ tenant: 'nakheel', email: 'admin@nakheel.test', password: 'Demo-pass-2026' }), { headers: { 'Content-Type': 'application/json' } });
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${reply.json('accessToken')}` };
  // A product of our own with a big stock, so the test does not empty the demo shop.
  const product = http.post(`${URL}/api/v1/products`, JSON.stringify({ sku: `LOAD-${Date.now()}`, name: 'منتج اختبار الحمل', description: '', category: 'اختبار', priceCents: 100, stock: 1000000 }), { headers });
  return { headers, product: product.json('id') };
}

const words = ['', 'حذاء', 'حقيبة', 'سماعة', 'ماء'];

export function browse({ headers }) {
  const q = words[Math.floor(Math.random() * words.length)];
  const reply = http.get(`${URL}/api/v1/products?limit=12&q=${encodeURIComponent(q)}`, { headers, tags: { kind: 'browse' } });
  check(reply, { 'browse 200': (r) => r.status === 200 });
}

export function order({ headers, product }) {
  const key = `${__VU}-${__ITER}-${Date.now()}`;
  const reply = http.post(`${URL}/api/v1/orders`, JSON.stringify({ items: [{ productId: product, quantity: 1 }] }), { headers: { ...headers, 'Idempotency-Key': key }, tags: { kind: 'order' } });
  check(reply, { 'order 201': (r) => r.status === 201 });
}

export function ask({ headers }) {
  const reply = http.post(`${URL}/api/v1/ai/ask`, JSON.stringify({ question: 'كم مدة إرجاع المنتج؟' }), { headers, tags: { kind: 'ask' } });
  check(reply, { 'ask done': (r) => r.status === 200 && r.body.includes('event: done') });
}
