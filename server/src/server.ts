import fastify from 'fastify'
import cors from '@fastify/cors'
import {
  serializerCompiler,
  validatorCompiler,
  ZodTypeProvider,
} from 'fastify-type-provider-zod'
import { env } from './env'
import { linksRoutes } from './routes/links'

const app = fastify().withTypeProvider<ZodTypeProvider>()

app.setValidatorCompiler(validatorCompiler)
app.setSerializerCompiler(serializerCompiler)

app.register(cors, {
  origin: '*',
  methods: ['GET', 'POST', 'DELETE', 'PATCH'],
})

// Healthcheck simples pra ping de container/monitor
app.get('/health', () => ({ status: 'ok' }))

// Rotas de links
app.register(linksRoutes)

app.setErrorHandler((error, _req, reply) => {
  // Erros de validação do Zod via fastify-type-provider-zod
  if (error.validation) {
    return reply.status(400).send({
      message: 'Validation error',
      issues: error.validation,
    })
  }

  // Erros conhecidos (HttpError) lançados pelos services
  if (error.statusCode && error.statusCode < 500) {
    return reply.status(error.statusCode).send({
      message: error.message,
    })
  }

  console.error(error)
  return reply.status(500).send({ message: 'Internal server error' })
})

app
  .listen({ port: env.PORT, host: '0.0.0.0' })
  .then(() => {
    console.log(`🚀 HTTP server running on http://localhost:${env.PORT}`)
  })
  .catch((err) => {
    console.error('❌ Failed to start server:', err)
    process.exit(1)
  })
