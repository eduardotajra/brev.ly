import 'dotenv/config'
import { z } from 'zod'

const envSchema = z.object({
  PORT: z.coerce.number().default(3333),
  DATABASE_URL: z.string().url(),

  // Cloudflare R2 é opcional em dev. Se ficar vazio, a rota
  // POST /links/exports responde 503 até você preencher o .env.
  CLOUDFLARE_ACCOUNT_ID: z.string().default(''),
  CLOUDFLARE_ACCESS_KEY_ID: z.string().default(''),
  CLOUDFLARE_SECRET_ACCESS_KEY: z.string().default(''),
  CLOUDFLARE_BUCKET: z.string().default(''),
  CLOUDFLARE_PUBLIC_URL: z.string().default(''),
})

const parsed = envSchema.safeParse(process.env)

if (!parsed.success) {
  console.error('❌ Variáveis de ambiente inválidas:', parsed.error.format())
  throw new Error('Invalid environment variables')
}

export const env = parsed.data

export function isR2Configured(): boolean {
  return Boolean(
    env.CLOUDFLARE_ACCOUNT_ID &&
      env.CLOUDFLARE_ACCESS_KEY_ID &&
      env.CLOUDFLARE_SECRET_ACCESS_KEY &&
      env.CLOUDFLARE_BUCKET &&
      env.CLOUDFLARE_PUBLIC_URL,
  )
}
