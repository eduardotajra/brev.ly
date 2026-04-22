import { S3Client } from '@aws-sdk/client-s3'
import { env } from '../env'

/**
 * Cliente S3 apontando para o Cloudflare R2.
 * R2 é 100% compatível com a API S3, usando o endpoint da conta.
 */
export const r2 = new S3Client({
  region: 'auto',
  endpoint: `https://${env.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: env.CLOUDFLARE_ACCESS_KEY_ID,
    secretAccessKey: env.CLOUDFLARE_SECRET_ACCESS_KEY,
  },
})
