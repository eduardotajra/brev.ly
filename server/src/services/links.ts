import { eq, desc, sql } from 'drizzle-orm'
import { db } from '../db'
import { links, type Link } from '../db/schema'
import { ConflictError, NotFoundError } from '../utils/errors'

interface CreateLinkInput {
  shortUrl: string
  originalUrl: string
}

export async function createLink(input: CreateLinkInput): Promise<Link> {
  const existing = await db
    .select({ shortUrl: links.shortUrl })
    .from(links)
    .where(eq(links.shortUrl, input.shortUrl))
    .limit(1)

  if (existing.length > 0) {
    throw new ConflictError('Essa URL encurtada já está em uso')
  }

  const [created] = await db
    .insert(links)
    .values({
      shortUrl: input.shortUrl,
      originalUrl: input.originalUrl,
    })
    .returning()

  return created
}

export async function listLinks(): Promise<Link[]> {
  return db.select().from(links).orderBy(desc(links.createdAt))
}

export async function getLink(shortUrl: string): Promise<Link> {
  const [link] = await db
    .select()
    .from(links)
    .where(eq(links.shortUrl, shortUrl))
    .limit(1)

  if (!link) {
    throw new NotFoundError('Link não encontrado')
  }

  return link
}

/**
 * Incremento atômico via SQL (access_count = access_count + 1).
 * Evita race conditions quando há vários acessos simultâneos.
 */
export async function incrementAccessCount(shortUrl: string): Promise<Link> {
  const [updated] = await db
    .update(links)
    .set({ accessCount: sql`${links.accessCount} + 1` })
    .where(eq(links.shortUrl, shortUrl))
    .returning()

  if (!updated) {
    throw new NotFoundError('Link não encontrado')
  }

  return updated
}

export async function deleteLink(shortUrl: string): Promise<void> {
  const result = await db
    .delete(links)
    .where(eq(links.shortUrl, shortUrl))
    .returning({ shortUrl: links.shortUrl })

  if (result.length === 0) {
    throw new NotFoundError('Link não encontrado')
  }
}
