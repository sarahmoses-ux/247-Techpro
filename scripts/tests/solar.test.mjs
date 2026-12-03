import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateSolar } from '../../src/utils/solar.js';
import { createRepairHandler } from '../../api/repairs.js';

test('a 1 kW continuous load needs 24 kWh/day, with losses and headroom included', () => {
  assert.deepEqual(calculateSolar({ mode: 'total', watts: 1000, hours: 24, sunHours: 4 }), {
    loadWatts: 1000, dailyKwh: 24, batteryKwh: 33.4, inverterKw: 1.3, panels: 15, solarKwp: 8.25,
  });
});
test('appliance schedules affect energy while connected watts determine inverter output', () => {
  const result = calculateSolar({ appliances: [{ name: 'Lights', quantity: 5, watts: 10, hours: 8 }, { name: 'Fan', quantity: 2, watts: 50, hours: 24 }] });
  assert.equal(result.loadWatts, 150);
  assert.equal(result.dailyKwh, 2.8);
  for (const input of [{ mode: 'total', watts: -5 }, { mode: 'total', watts: 1000, hours: 25 }, { appliances: [] }, { appliances: [{ name: 'Fan', quantity: 1.5, watts: 50, hours: 24 }] }]) assert.throws(() => calculateSolar(input));
});
test('solar submission recalculates results, delivers to the company and rejects bad loads', async () => {
  let mail;
  const handler = createRepairHandler({ solar: true, env: { SMTP_HOST: 'smtp.example.test', SMTP_USER: 'info@247techpro.com.ng', SMTP_PASS: 'test-only' }, createTransport: () => ({ sendMail: async data => { mail = data; return { accepted: ['info@247techpro.com.ng'] }; }, close() {} }) });
  const body = { name: 'Test Customer', email: 'test@example.test', phone: '+2348100000000', location: 'Lagos', consent: true, serviceId: 'solar-inverter', solarInput: { mode: 'total', watts: 1000, hours: 24, sunHours: 4 }, requirements: [{ question: 'Fake result', answer: 'free system' }] };
  async function invoke(data) {
    const res = { setHeader() {}, status(code) { this.code = code; return this; }, json(value) { this.body = value; return this; } };
    await handler({ method: 'POST', headers: { host: 'example.test', origin: 'https://example.test', 'content-type': 'application/json' }, body: data }, res);
    return res;
  }
  const result = await invoke(body);
  assert.equal(result.code, 200); assert.match(result.body.reference, /^SOL-/);
  assert.equal(mail.to, 'info@247techpro.com.ng');
  assert.match(mail.text, /33.4 kWh/); assert.doesNotMatch(mail.text, /free system/);
  assert.equal((await invoke({ ...body, solarInput: { ...body.solarInput, hours: 25 } })).code, 400);
});
