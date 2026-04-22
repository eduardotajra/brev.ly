import { migrate } from 'drizzle-orm/postgres-js/migrator'
import { connection, db } from './index'

async function runMigrations() {
  console.log('⏳ Running migrations...')
  const start = Date.now()

  await migrate(db, { migrationsFolder: './src/db/migrations' })

  const duration = Date.now() - start
  console.log(`✅ Migrations completed in ${duration}ms`)

  await connection.end()
  process.exit(0)
}

runMigrations().catch((err) => {
  console.error('❌ Migration failed:', err)
  process.exit(1)
})
