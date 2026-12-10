import { browserStorage } from '@/shared/lib/storage'
import { createJobHistory } from './core/job-history'

/** The one job list of the page, shared by the product page (adds) and the jobs page (reads). */
export const jobHistory = createJobHistory(browserStorage())
