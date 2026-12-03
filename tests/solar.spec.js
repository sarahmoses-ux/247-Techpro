import { test, expect } from '@playwright/test';

test('solar planner calculates, invalidates stale results and submits complete quote', async ({ page }) => {
  await page.goto('/services/solar-inverter#solar-calculator');
  const planner = page.locator('#solar-calculator');
  await planner.getByLabel('How would you like to enter your load?').selectOption('total');
  await planner.getByLabel('Total running load (watts)').fill('1000');
  await planner.getByRole('button', { name: 'Calculate my solar solution' }).click();
  await expect(planner.locator('.solar-metrics')).toContainText('33.4 kWh');
  await expect(planner.locator('.solar-metrics')).toContainText('15 × 550 W');
  await planner.getByLabel('Total running load (watts)').fill('500');
  await expect(planner.locator('.solar-metrics')).toHaveCount(0);
  await planner.getByRole('button', { name: 'Calculate my solar solution' }).click();
  await planner.getByLabel('Full name', { exact: true }).fill('Test Customer');
  await planner.getByLabel('Email address', { exact: true }).fill('test@example.test');
  await planner.getByLabel('Phone number', { exact: true }).fill('+2348100000000');
  await planner.getByLabel('Installation location', { exact: true }).fill('Lagos');
  await planner.getByRole('checkbox').check();
  await page.route('**/api/solar', async route => {
    const body = route.request().postDataJSON();
    expect(body.solarInput.watts).toBe('500');
    expect(body.requirements.some(r => r.answer.includes('16.7 kWh'))).toBe(true);
    await route.fulfill({ json: { success: true, reference: 'SOL-TEST' } });
  });
  await planner.getByRole('button', { name: 'Submit solution for a quote' }).click();
  await expect(planner.getByRole('heading', { name: 'Thank you. Your request has been received.' })).toBeVisible();
});

test('appliance planner works on mobile and retains contact details after failed delivery', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto('/services/solar-inverter#solar-calculator');
  const planner = page.locator('#solar-calculator');
  await planner.getByLabel('Appliance name', { exact: true }).fill('Fan');
  await planner.getByLabel('Watts each', { exact: true }).fill('50');
  await planner.getByRole('button', { name: 'Calculate my solar solution' }).click();
  await expect(planner.locator('.solar-metrics')).toContainText('1.20 kWh');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await planner.getByLabel('Full name', { exact: true }).fill('Test Customer');
  await planner.getByLabel('Email address', { exact: true }).fill('test@example.test');
  await planner.getByLabel('Phone number', { exact: true }).fill('+2348100000000');
  await planner.getByLabel('Installation location', { exact: true }).fill('Lagos');
  await planner.getByRole('checkbox').check();
  await page.route('**/api/solar', route => route.fulfill({ status: 503, json: { success: false } }));
  await planner.getByRole('button', { name: 'Submit solution for a quote' }).click();
  await expect(planner.getByRole('alert')).toContainText('try again');
  await expect(planner.getByLabel('Full name', { exact: true })).toHaveValue('Test Customer');
});
