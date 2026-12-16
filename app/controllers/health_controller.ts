import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'

const DB_CHECK_TIMEOUT_MS = 1000

export default class HealthController {
  public async index({ response }: HttpContext) {
    const startedAt = performance.now()

    try {
      await this.checkDatabase()

      return response.status(200).json({
        status: 'ok',
        service: 'api-pagos-qr',
        checks: {
          database: {
            status: 'up',
            latencyMs: Math.round(performance.now() - startedAt),
          },
        },
        timestamp: new Date().toISOString(),
      })
    } catch {
      return response.status(503).json({
        status: 'error',
        service: 'api-pagos-qr',
        checks: {
          database: {
            status: 'down',
            latencyMs: Math.round(performance.now() - startedAt),
          },
        },
        timestamp: new Date().toISOString(),
      })
    }
  }

  private async checkDatabase() {
    let timeoutId: ReturnType<typeof setTimeout> | undefined

    try {
      await Promise.race([
        db.rawQuery('SELECT 1'),
        new Promise((_, reject) => {
          timeoutId = setTimeout(
            () => reject(new Error('DB health check timeout')),
            DB_CHECK_TIMEOUT_MS
          )
        }),
      ])
    } finally {
      if (timeoutId) {
        clearTimeout(timeoutId)
      }
    }
  }
}