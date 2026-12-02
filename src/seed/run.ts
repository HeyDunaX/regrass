/**
 * `npm run seed` — executed with `payload run`, which loads .env and the config.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { seed } from './seed'

const payload = await getPayload({ config })
try {
  await seed(payload, (m) => payload.logger.info(`[seed] ${m}`))
  payload.logger.info('[seed] done')
} catch (err) {
  payload.logger.error({ err, msg: '[seed] failed' })
  process.exitCode = 1
} finally {
  await payload.destroy?.()
}
process.exit()
