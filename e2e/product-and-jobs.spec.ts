import { expect, test } from '@playwright/test'

test('the product turns 360° from its frames, by keyboard too', async ({ page }) => {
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

test('a started job is disabled until accepted, then followed and cancelled on the Jobs page', async ({ page }) => {
  // Hold the backend's answer so the disabled state can be seen.
  let release: () => void = () => {}
  const held = new Promise<void>((resolve) => (release = resolve))
  await page.route('**/api/jobs', async (route) => {
    await held
    await route.continue()
  })

  await page.goto('/products/ast_00042')
  await page.getByRole('button', { name: 'Start render job' }).click()
  const sending = page.getByRole('button', { name: 'Sending…' })
  await expect(sending).toBeDisabled()
  release()
  await expect(page.getByText(/Accepted as job_/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Start render job' })).toBeEnabled()

  await page.getByRole('link', { name: 'View job status' }).click()
  await expect(page).toHaveURL(/\/jobs$/)
  const job = page.locator('main li').first()
  const bar = job.getByRole('progressbar')
  await expect(bar).toHaveAttribute('aria-valuetext', /In progress/)
  // Progress arrives over SSE without a reload.
  await expect.poll(async () => Number(await bar.getAttribute('aria-valuenow')), { timeout: 10_000 }).toBeGreaterThan(0)

  await job.getByRole('button', { name: 'Cancel' }).click()
  await expect(page.getByText('Cancel request accepted')).toBeVisible()
  await expect(job.getByText('Cancelled')).toBeVisible()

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
