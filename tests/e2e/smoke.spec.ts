import { test, expect } from '@playwright/test';

const PAGES = [
  { path: '/',            name: 'Dashboard' },
  { path: '/rounds',      name: 'Rounds' },
  { path: '/analysis',    name: 'Analysis' },
  { path: '/short-game',  name: 'Short Game' },
  { path: '/handicap',    name: 'Handicap' },
];

for (const page of PAGES) {
  test(`${page.name} — loads without crash`, async ({ page: p }) => {
    const jsErrors: string[] = [];
    const consoleErrors: string[] = [];
    p.on('pageerror', err => jsErrors.push(err.message));
    p.on('console', msg => { if (msg.type() === 'error') consoleErrors.push(msg.text()); });

    await p.goto(page.path, { waitUntil: 'networkidle' });

    const crashCount = await p.locator('text=Application error').count();
    const exceptionCount = await p.locator('text=client-side exception').count();

    if (jsErrors.length > 0) console.log(`JS ERRORS on ${page.name}:`, jsErrors);
    if (consoleErrors.length > 0) console.log(`CONSOLE ERRORS on ${page.name}:`, consoleErrors);

    expect(crashCount, `Crash overlay on ${page.name}`).toBe(0);
    expect(exceptionCount, `Exception overlay on ${page.name}`).toBe(0);
    expect(jsErrors, `JS errors on ${page.name}: ${jsErrors.join(', ')}`).toHaveLength(0);
  });

  test(`${page.name} — has content`, async ({ page: p }) => {
    await p.goto(page.path, { waitUntil: 'networkidle' });
    const body = await p.locator('body').innerText();
    expect(body.length).toBeGreaterThan(50);
  });
}

test('Theme switcher — opens and changes theme', async ({ page: p }) => {
  const jsErrors: string[] = [];
  p.on('pageerror', err => jsErrors.push(err.message));
  await p.goto('/', { waitUntil: 'networkidle' });
  
  const themeBtn = p.locator('button').filter({ hasText: /🎨/ });
  await expect(themeBtn).toBeVisible();
  await themeBtn.click();
  await expect(p.locator('text=Choose Design')).toBeVisible();
  await p.locator('text=iOS / Apple').click();
  await expect(p.locator('text=Choose Design')).not.toBeVisible({ timeout: 3000 });
  expect(jsErrors).toHaveLength(0);
});

test('Rounds — scorecard opens on tap', async ({ page: p }) => {
  const jsErrors: string[] = [];
  p.on('pageerror', err => jsErrors.push(err.message));
  await p.goto('/rounds', { waitUntil: 'networkidle' });
  
  // Click the first round card (has cursor:pointer style)
  const cards = p.locator('div').filter({ hasText: /GIR|FW|Putts/ }).first();
  await cards.click();
  
  // Scorecard shows hole table - look for hole numbers
  await expect(p.locator('text=Hole').first()).toBeVisible({ timeout: 5000 });
  expect(jsErrors).toHaveLength(0);
});
