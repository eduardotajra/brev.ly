import { Readable } from 'node:stream'
import { randomUUID } from 'node:crypto'
import { stringify } from 'csv-stringify'
import { Upload } from '@aws-sdk/lib-storage'
import { connection } from '../db'
import { r2 } from '../lib/r2'
import { env, isR2Configured } from '../env'
import { ServiceUnavailableError } from '../utils/errors'

interface LinkRow {
  short_url: string
  original_url: string
  access_count: number
  created_at: Date | string
}

/**
 * Exporta todos os links para CSV no Cloudflare R2.
 *
 * Estratégia performática (não carrega tudo na memória):
 *   1. Abre um cursor no Postgres (batches de 1000 rows).
 *   2. Cria um Readable a partir do async iterator.
 *   3. Pipe pelo csv-stringify (streaming).
 *   4. Upload multipart pro R2 via @aws-sdk/lib-storage.
 *
 * Nome do arquivo: UUID v4 aleatório + ".csv".
 */
export async function exportLinksToCsv(): Promise<{ url: string }> {
  if (!isR2Configured()) {
    throw new ServiceUnavailableError(
      'Cloudflare R2 não configurado. Preencha as variáveis CLOUDFLARE_* no .env',
    )
  }

  const filename = `${randomUUID()}.csv`

  async function* rowsGenerator() {
    const cursor = connection<LinkRow[]>`
      SELECT short_url, original_url, access_count, created_at
      FROM links
      ORDER BY created_at DESC
    `.cursor(1000)

    for await (const batch of cursor) {
      for (const row of batch) {
        yield {
          'URL Original': row.original_url,
          'URL Encurtada': row.short_url,
          'Acessos': row.access_count,
          'Criado em': new Date(row.created_at).toISOString(),
        }
      }
    }
  }

  const sourceStream = Readable.from(rowsGenerator())

  const csvStream = sourceStream.pipe(
    stringify({
      header: true,
      columns: ['URL Original', 'URL Encurtada', 'Acessos', 'Criado em'],
      bom: true, // BOM pra Excel renderizar acentos corretamente
    }),
  )

  const upload = new Upload({
    client: r2,
    params: {
      Bucket: env.CLOUDFLARE_BUCKET,
      Key: filename,
      Body: csvStream,
      ContentType: 'text/csv; charset=utf-8',
    },
  })

  await upload.done()

  const publicUrl = env.CLOUDFLARE_PUBLIC_URL.replace(/\/$/, '')
  return { url: `${publicUrl}/${filename}` }
}
