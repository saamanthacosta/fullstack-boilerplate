import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('React app', () => {
  test('renders the showcase with no axe violations', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('One UI foundation.');
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test('creates and deletes a project through the real API and Prisma', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Projects' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Projects' })).toBeVisible();
    await expect(page.getByText('Aurora', { exact: true })).toBeVisible();

    const name = `React project ${Date.now()}`;
    await page.getByLabel('Project name').fill(name);
    await page.getByRole('button', { name: 'Create project' }).click();
    await expect(page.getByText(name, { exact: true })).toBeVisible();

    await page.getByRole('button', { name: `Delete ${name}` }).click();
    await expect(page.getByText(name, { exact: true })).toHaveCount(0);

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test('shows the not-found route and navigates back home', async ({ page }) => {
    await page.goto('/missing-route');
    await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
    await page.getByRole('link', { name: 'Back to the showcase' }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('One UI foundation.');
  });
});

test.describe('Vue app', () => {
  test('renders the showcase with no axe violations', async ({ page }) => {
    await page.goto('/vue.html');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('One UI foundation.');
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test('creates and deletes a project through the real API and Prisma', async ({ page }) => {
    await page.goto('/vue.html');
    await page.getByRole('link', { name: 'Projects' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Projects' })).toBeVisible();
    await expect(page.getByText('Aurora', { exact: true })).toBeVisible();

    const name = `Vue project ${Date.now()}`;
    await page.getByLabel('Project name').fill(name);
    await page.getByRole('button', { name: 'Create project' }).click();
    await expect(page.getByText(name, { exact: true })).toBeVisible();

    await page.getByRole('button', { name: `Delete ${name}` }).click();
    await expect(page.getByText(name, { exact: true })).toHaveCount(0);

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test('shows the not-found route and navigates back home', async ({ page }) => {
    await page.goto('/vue.html#/missing-route');
    await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
    await page.getByRole('link', { name: 'Back to the showcase' }).click();
    await expect(page).toHaveURL(/\/vue\.html#\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('One UI foundation.');
  });
});
