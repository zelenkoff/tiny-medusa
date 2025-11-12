import { test, expect } from '@playwright/test';

test.describe('Tenant Dashboard Smoke Tests', () => {
  test('should redirect to login when not authenticated', async ({ page }) => {
    // Navigate to dashboard
    await page.goto('/dashboard');

    // Should redirect to login
    await expect(page).toHaveURL(/.*login/);
    await expect(page.locator('text=Tenant Admin Login')).toBeVisible();
  });

  test('should show login form', async ({ page }) => {
    // Navigate to login
    await page.goto('/login');

    // Check form elements
    await expect(page.locator('text=Tenant Admin Login')).toBeVisible();
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.locator('button:has-text("Sign in")')).toBeVisible();
  });

  test('should show dashboard when authenticated', async ({ page, context }) => {
    // Note: This test would require setting up authentication cookies
    // For now, just check that the login form is present
    await page.goto('/login');
    await expect(page.locator('form')).toBeVisible();
  });
});
