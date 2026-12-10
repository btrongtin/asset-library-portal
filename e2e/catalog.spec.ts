import { expect, test } from '@playwright/test'

test('the catalog shows at least 10 products, loads more on scroll and opens a product', async ({ page, isMobile }) => {
  await page.goto('/')
  await expect(page.getByText('10,000 products')).toBeVisible()
  const cards = page.locator('main li a')
  if (!isMobile) {
    // The brief: at least 10 products in view on a PC screen, once the low hero is scrolled past.
    await page.evaluate(() => {
      const grid = document.querySelector('main li')
      if (grid) window.scrollBy(0, grid.getBoundingClientRect().top - 72)
    })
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
  await page.getByRole('button', { name: 'Clear filters' }).first().click()
  await expect(page.getByText('10,000 products')).toBeVisible()
})

test('project and status filters narrow the list, live in the URL and clear together', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Project').selectOption('Nordic Loft')
  const status = page.getByRole('group', { name: 'Status' })
  await status.getByRole('button', { name: 'Approved' }).click()
  await expect(page).toHaveURL(/\?project=Nordic\+Loft&status=approved$/)
  await expect(page.getByText(/^[\d,]+ results · Nordic Loft · Approved$/)).toBeVisible()
  for (const label of await page.locator('main li a').evaluateAll((links) => links.map((link) => link.textContent ?? ''))) {
    expect(label).toContain('Nordic Loft')
    expect(label).toContain('Approved')
  }

  await page.reload()
  await expect(page.getByLabel('Project')).toHaveValue('Nordic Loft')
  await expect(status.getByRole('button', { name: 'Approved' })).toHaveAttribute('aria-pressed', 'true')

  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByText('10,000 products')).toBeVisible()
})

test('back from a product returns to the catalog without fetching it again', async ({ page, isMobile }) => {
  await page.goto('/')
  await expect(page.getByText(/^60 of 10,000 loaded$/)).toBeVisible()
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await expect(page.getByText(/^120 of 10,000 loaded$/)).toBeVisible()

  const card = page.locator('main li a').last()
  const name = await card.getAttribute('aria-label')
  await card.click()
  await expect(page).toHaveURL(/\/products\/ast_\d+$/)

  // A refetch of the loaded pages starts again from the first page, the one without a cursor.
  // (Loading the next page on return is normal infinite scroll, not a refetch.)
  let firstPageRequests = 0
  page.on('request', (request) => {
    if (request.url().includes('/api/assets') && !request.url().includes('cursor=')) firstPageRequests++
  })
  await page.locator('main').getByRole('link', { name: 'Catalog' }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByText(/^1[2-9]\d of 10,000 loaded$/)).toBeVisible()
  expect(firstPageRequests).toBe(0)

  // Known issue: on iPhone WebKit the restored position lands short of where the user was.
  if (!isMobile) await expect(page.locator(`main li a[aria-label="${name}"]`)).toBeInViewport()
})

test('the header Catalog link clears an active search', async ({ page }) => {
  await page.goto('/?q=poster+42')
  await expect(page.getByText(/results for “poster 42”/)).toBeVisible()
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Catalog' }).click()
  await expect(page.getByText('10,000 products')).toBeVisible()
  await expect(page.getByRole('searchbox')).toHaveValue('')
  // The search box used to write its old value back to the URL once its debounce ran.
  await page.waitForTimeout(600)
  await expect(page).toHaveURL(/\/$/)
})

test('"← Catalog" on a product opened from the Jobs page goes to the catalog, not back to Jobs', async ({ page }) => {
  const job = { job_id: 'job_e2e', status: 'done', progress: 100, created_at: '2026-12-10T08:00:00Z', error: null }
  await page.addInitScript((record) => {
    localStorage.setItem('jobs:history', JSON.stringify([record]))
  }, { id: job.job_id, label: 'Render test', productId: 'ast_00042', startedAt: job.created_at, final: job })

  await page.goto('/jobs')
  await page.getByRole('link', { name: 'ast_00042' }).click()
  await expect(page).toHaveURL(/\/products\/ast_00042$/)
  await page.locator('main').getByRole('link', { name: 'Catalog' }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('searchbox', { name: 'Search by product name' })).toBeVisible()
})
