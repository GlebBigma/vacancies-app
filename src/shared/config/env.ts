import { z } from 'zod'

const envSchema = z.object({
  // httpUrl, а не url: url() пропускає будь-яку схему, зокрема javascript:
  VITE_API_BASE_URL: z.httpUrl(),
})

// Без адреси API застосунок падає одразу під час старту з повідомленням,
// а не з незрозумілою помилкою fetch у першому запиті
const parsed = envSchema.safeParse(import.meta.env)

if (!parsed.success) {
  throw new Error(`Некоректні змінні оточення, див. .env.example\n${z.prettifyError(parsed.error)}`)
}

export const env = {
  apiBaseUrl: parsed.data.VITE_API_BASE_URL.replace(/\/+$/, ''),
}
