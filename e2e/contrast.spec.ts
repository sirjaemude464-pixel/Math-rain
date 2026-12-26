import { expect, test } from '@playwright/test';

const luminance = (rgb: string) => {
  const [r, g, b] = (rgb.match(/\d+/g) ?? []).slice(0, 3).map((v) => {
    const s = Number(v) / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

test('links are readable in both themes', async ({ page }) => {
  await page.goto('/skins');
  const link = page.getByRole('link', { name: 'Open Rocket' });
  await expect(link).toBeVisible();
  for (const theme of ['light', 'dark']) {
    await expect(page.getByRole('button', { name: /Theme/ })).toHaveText(
      `Theme: ${theme}`,
    );
    const { color, background } = await link.evaluate((e) => ({
      color: getComputedStyle(e).color,
      background: getComputedStyle(document.body).backgroundColor,
    }));
    const [light, dark] = [luminance(color), luminance(background)].sort(
      (a, b) => b - a,
    );
    expect((light + 0.05) / (dark + 0.05)).toBeGreaterThan(4.5);
    await page.getByRole('button', { name: /Theme/ }).click();
  }
});
