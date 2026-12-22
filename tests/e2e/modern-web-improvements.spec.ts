import { expect, test } from '@playwright/test';

test('accessibility dialog light-dismisses without closing on its own surface', async ({ page }) => {
    await page.goto('/en/');

    const trigger = page.locator('#accessibility-trigger');
    const dialog = page.locator('#accessibility-dialog');
    await trigger.click();

    const bounds = await dialog.boundingBox();
    expect(bounds).not.toBeNull();
    if (!bounds) return;

    await page.mouse.click(bounds.x + 2, bounds.y + 2);
    await expect(dialog).toBeVisible();

    await page.mouse.click(0, 0);
    await expect(dialog).toBeHidden();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(trigger).toBeFocused();
});

test('bounds-checks the light-dismiss fallback for browsers without closedby', async ({ page }) => {
    await page.addInitScript(() => {
        Reflect.deleteProperty(HTMLDialogElement.prototype, 'closedBy');
    });
    await page.goto('/en/');

    const trigger = page.locator('#accessibility-trigger');
    const dialog = page.locator('#accessibility-dialog');
    await trigger.click();
    await dialog.evaluate((element) => element.removeAttribute('closedby'));

    const bounds = await dialog.boundingBox();
    expect(bounds).not.toBeNull();
    if (!bounds) return;

    await page.mouse.click(bounds.x + 2, bounds.y + 2);
    await expect(dialog).toBeVisible();

    await page.mouse.click(0, 0);
    await expect(dialog).toBeHidden();
});

test('announces language proficiency as a bounded meter', async ({ page }) => {
    await page.goto('/en/');

    const spanishMeter = page.getByRole('meter', { name: 'Spanish: Native speaker' });
    await expect(spanishMeter).toHaveAttribute('aria-valuemin', '0');
    await expect(spanishMeter).toHaveAttribute('aria-valuemax', '100');
    await expect(spanishMeter).toHaveAttribute('aria-valuenow', '100');
});

test('fits long locale-banner content and hides immediately with reduced motion', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(() => {
        Object.defineProperty(navigator, 'languages', { configurable: true, value: ['fr-FR'] });
    });
    await page.goto('/en/');

    const banner = page.locator('#locale-banner');
    await expect(banner).toHaveAttribute('data-visible', 'true');
    await banner.locator('.locale-banner-message').evaluate((element) => {
        element.textContent = 'A long translated banner message '.repeat(20);
    });
    await expect.poll(() => banner.evaluate((element) => element.scrollHeight <= element.clientHeight)).toBe(true);

    await page.locator('#locale-banner-dismiss').click();
    await expect(banner).toBeHidden();
});

test('uses standard visible scrollbar styling', async ({ page }) => {
    await page.goto('/en/');

    const scrollbar = page.locator('.scrollbar-thin').first();
    await expect(scrollbar).toHaveCSS('scrollbar-width', 'thin');
    await expect(scrollbar).toHaveCSS('scrollbar-color', /203, 213, 225/);
});
