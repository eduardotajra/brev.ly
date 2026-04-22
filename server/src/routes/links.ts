import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'
import {
  createLink,
  listLinks,
  getLink,
  incrementAccessCount,
  deleteLink,
} from '../services/links'
import { exportLinksToCsv } from '../services/export'

/**
 * Short URL: letras, números, hífens e underscores.
 * Tamanho: 3-60 caracteres.
 */
const shortUrlParam = z
  .string()
  .min(3, 'Mínimo 3 caracteres')
  .max(60, 'Máximo 60 caracteres')
  .regex(
    /^[a-zA-Z0-9_-]+$/,
    'URL encurtada deve conter apenas letras, números, hífens e underscores',
  )

const linkSchema = z.object({
  shortUrl: z.string(),
  originalUrl: z.string(),
  accessCount: z.number(),
  createdAt: z.date(),
})

export async function linksRoutes(app: FastifyInstance) {
  const server = app.withTypeProvider<ZodTypeProvider>()

  // Criar link
  server.post(
    '/links',
    {
      schema: {
        body: z.object({
          originalUrl: z.string().url('Informe uma URL válida'),
          shortUrl: shortUrlParam,
        }),
        response: {
          201: linkSchema,
        },
      },
    },
    async (request, reply) => {
      const link = await createLink(request.body)
      return reply.status(201).send(link)
    },
  )

  // Listar todos os links
  server.get(
    '/links',
    {
      schema: {
        response: {
          200: z.object({
            links: z.array(linkSchema),
          }),
        },
      },
    },
    async () => {
      const list = await listLinks()
      return { links: list }
    },
  )

  // Obter link original a partir da short URL (sem incrementar acesso)
  server.get(
    '/links/:shortUrl',
    {
      schema: {
        params: z.object({ shortUrl: z.string() }),
        response: { 200: linkSchema },
      },
    },
    async (request) => {
      return getLink(request.params.shortUrl)
    },
  )

  // Incrementar contador de acessos (rota dedicada, chamada pelo redirect)
  server.patch(
    '/links/:shortUrl/access',
    {
      schema: {
        params: z.object({ shortUrl: z.string() }),
        response: { 200: linkSchema },
      },
    },
    async (request) => {
      return incrementAccessCount(request.params.shortUrl)
    },
  )

  // Deletar
  server.delete(
    '/links/:shortUrl',
    {
      schema: {
        params: z.object({ shortUrl: z.string() }),
        response: { 204: z.null() },
      },
    },
    async (request, reply) => {
      await deleteLink(request.params.shortUrl)
      return reply.status(204).send()
    },
  )

  // Exportar CSV pro Cloudflare R2
  server.post(
    '/links/exports',
    {
      schema: {
        response: {
          200: z.object({ url: z.string().url() }),
        },
      },
    },
    async () => {
      return exportLinksToCsv()
    },
  )
}
