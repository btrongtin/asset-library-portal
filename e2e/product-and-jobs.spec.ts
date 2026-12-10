import { expect, test } from '@playwright/test'

test('the product turns 360° from its frames, by keyboard too', async ({ page }) => {
  // A returning visitor: no intro swing, so the angles below are exact.
  await page.addInitScript(() => localStorage.setItem('viewer:rotate-learned', 'true'))
  await page.goto('/products/ast_00042')
  const viewer = page.getByRole('slider', { name: /Rotate/ })
  await expect(viewer).toHaveAttribute('data-drawn-src', /\/img\/frames\/ast_00042\/0\.png$/)
  await expect(viewer).toHaveAttribute('aria-valuemax', '350')

  await viewer.focus()
  await page.keyboard.press('ArrowRight')
  await expect(viewer).toHaveAttribute('aria-valuenow', '10')
  await page.keyboard.press('End')
  await expect(viewer).toHaveAttribute('aria-valuenow', '350')
})

test('a first-time visitor sees the product swing once and a rotate hint until they turn it', async ({ page }) => {
  await page.goto('/products/ast_00042')
  const viewer = page.getByRole('slider', { name: /Rotate/ })
  const hint = page.getByText(/^(Drag|Swipe) to rotate 360°$/)
  await expect(hint).toHaveCSS('opacity', '1', { timeout: 15_000 })
  // The swing leaves the first frame and comes back to it.
  await expect(viewer).not.toHaveAttribute('data-drawn-src', /\/0\.png$/)
  await expect(viewer).toHaveAttribute('data-drawn-src', /\/0\.png$/)

  await viewer.focus()
  await page.keyboard.press('ArrowRight')
  await expect(hint).toHaveCSS('opacity', '0')

  // Once they have turned a product, the hint does not come back.
  await page.reload()
  await expect(viewer).toHaveAttribute('aria-valuemax', '350')
  await page.waitForTimeout(1500)
  await expect(hint).toHaveCSS('opacity', '0')
})

test('a started job is disabled until accepted, then followed and cancelled on the Jobs page', async ({ page }) => {
  // Hold the backend's answer so the disabled state can be seen.
  let release: () => void = () => {}
  const held = new Promise<void>((resolve) => (release = resolve))
  await page.route('**/api/jobs', async (route) => {
    await held
    await route.continue()
  })

  await page.goto('/products/ast_00042')
  await page.getByRole('button', { name: 'Request render package' }).click()
  const sending = page.getByRole('button', { name: 'Sending request…' })
  await expect(sending).toBeDisabled()
  release()
  await expect(page.getByText(/Request received, ref job_/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Request render package' })).toBeEnabled()

  await page.getByRole('link', { name: 'See all render packages' }).click()
  await expect(page).toHaveURL(/\/jobs$/)
  const job = page.locator('main li').first()
  const bar = job.getByRole('progressbar')
  await expect(bar).toHaveAttribute('aria-valuetext', /In progress/)
  // Progress arrives over SSE without a reload.
  await expect.poll(async () => Number(await bar.getAttribute('aria-valuenow')), { timeout: 10_000 }).toBeGreaterThan(0)

  await job.getByRole('button', { name: 'Cancel' }).click()
  await expect(page.getByText('Cancel request received')).toBeVisible()
  await expect(job.getByText('Cancelled')).toBeVisible()

  // The filter buttons: a cancelled request is finished, not active.
  const show = page.getByRole('group', { name: 'Show' })
  await show.getByRole('button', { name: /^Active/ }).click()
  await expect(page).toHaveURL(/\/jobs\?show=active$/)
  await expect(job).toBeHidden()
  await show.getByRole('button', { name: /^Finished/ }).click()
  await expect(job).toBeVisible()
  await show.getByRole('button', { name: /^All/ }).click()

  // Finished jobs stay listed, also after a reload, and after the backend has forgotten them
  // (it drops finished jobs after some minutes): the last status is kept in the browser.
  await page.route('**/api/jobs/job_*', (route) =>
    route.fulfill({ status: 404, json: { error: { code: 'job_not_found', message: 'Job not found.' } } }),
  )
  await page.reload()
  const kept = page.locator('main li').first()
  await expect(kept.getByText('Cancelled')).toBeVisible()
  await expect(kept.getByRole('progressbar')).toHaveAttribute('aria-valuetext', /Cancelled/)
})

test('the product page follows its latest request live, can cancel it, and keeps it after a reload', async ({ page }) => {
  await page.goto('/products/ast_00077')
  await page.getByRole('button', { name: 'Request render package' }).click()

  const panel = page.getByRole('region', { name: 'Render package' })
  const bar = panel.getByRole('progressbar')
  await expect(bar).toBeVisible()
  await expect.poll(async () => Number(await bar.getAttribute('aria-valuenow')), { timeout: 10_000 }).toBeGreaterThan(0)

  await panel.getByRole('button', { name: 'Cancel' }).click()
  await expect(page.getByText('Cancel request received')).toBeVisible()
  await expect(bar).toHaveAttribute('aria-valuetext', /Cancelled/)

  await page.reload()
  await expect(page.getByRole('region', { name: 'Render package' }).getByRole('progressbar')).toHaveAttribute(
    'aria-valuetext',
    /Cancelled/,
  )
})
