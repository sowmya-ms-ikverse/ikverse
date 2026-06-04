import { expect, test } from '@playwright/test';

test.describe('Auth smoke flows', () => {
  test('root redirects unauthenticated users to signup', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveURL(/\/signup$/);
    await expect(page.getByRole('heading', { name: /create account/i })).toBeVisible();
  });

  test('login page renders expected content', async ({ page }) => {
    await page.goto('/login');

    await expect(page.getByRole('heading', { name: /welcome back/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /^sign in$/i })).toBeVisible();
  });

  test('user can move from signup to login', async ({ page }) => {
    await page.goto('/signup');

    await page.getByRole('button', { name: /^sign in$/i }).click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('heading', { name: /welcome back/i })).toBeVisible();
  });

  test('user can move from login to signup', async ({ page }) => {
    await page.goto('/login');

    await page.getByRole('button', { name: /^sign up$/i }).click();
    await expect(page).toHaveURL(/\/signup$/);
    await expect(page.getByRole('heading', { name: /create account/i })).toBeVisible();
  });
});
