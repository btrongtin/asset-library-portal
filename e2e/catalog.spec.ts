import { expect, test } from '@playwright/test'

test('the catalog shows at least 10 products, loads more on scroll and opens a product', async ({ page, isMobile }) => {
  await page.goto('/')
  await expect(page.getByText('10,000 products')).toBeVisible()
  const cards = page.locator('main li a')
  if (!isMobile) {
    // The brief: at least 10 products in view on a PC screen.
    const inView = await cards.evaluateAll((links) =>
      links.filter((link) => {
        const box = link.getBoundingClientRect()
        return box.top >= 0 && box.bottom <= window.innerHeight
      }).length,
    )
    expect(inView).toBeGreaterThanOrEqual(10)
  }

  await expect(page.getByText(/^60 of 10,000 loaded$/)).toBeVisible()
  const firstName = await cards.first().getAttribute('aria-label')
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await expect(page.getByText(/^120 of 10,000 loaded$/)).toBeVisible()
  // Virtualized: far fewer cards in the DOM than loaded.
  expect(await cards.count()).toBeLessThan(120)

  await page.evaluate(() => window.scrollTo(0, 0))
  // Rows are recycled: wait until the first row is rendered again before clicking it.
  await expect(cards.first()).toHaveAttribute('aria-label', firstName!)
  await cards.first().click()
  await expect(page).toHaveURL(/\/products\/ast_\d+$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(firstName!.split(',')[0])
})

test('search by name narrows the list and lives in the URL', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('searchbox', { name: 'Search by product name' }).fill('poster 42')
  await expect(page).toHaveURL(/\?q=poster\+42$/)
  await expect(page.getByText(/results for “poster 42”/)).toBeVisible()
  for (const name of await page.locator('main li a p.font-medium').allTextContents()) {
    expect(name.toLowerCase()).toContain('poster 42')
  }

  await page.reload()
  await expect(page.getByRole('searchbox')).toHaveValue('poster 42')

  await page.getByRole('searchbox').fill('no such product zzz')
  await expect(page.getByText('No products match “no such product zzz”')).toBeVisible()
  await page.getByRole('button', { name: 'Clear search' }).first().click()
  await expect(page.getByText('10,000 products')).toBeVisible()
})
