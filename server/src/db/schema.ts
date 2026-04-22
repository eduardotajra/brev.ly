import { pgTable, text, integer, timestamp } from 'drizzle-orm/pg-core'

/**
 * Tabela de links encurtados.
 *
 * Decisão: `short_url` é a primary key, já que escolhemos usá-la como
 * identificador nas operações da API (consistente e REST-idiomático).
 * A unicidade da short_url é garantida pelo próprio PK constraint.
 */
export const links = pgTable('links', {
  shortUrl: text('short_url').primaryKey(),
  originalUrl: text('original_url').notNull(),
  accessCount: integer('access_count').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
})

export type Link = typeof links.$inferSelect
export type NewLink = typeof links.$inferInsert
