import { useEffect, useState } from 'react'
import { useParams, Navigate } from 'react-router-dom'
import { AxiosError } from 'axios'
import { Spinner } from '@phosphor-icons/react'
import { Logo } from '../components/logo'
import { incrementAccess } from '../lib/links-api'

type Status = 'loading' | 'redirecting' | 'not-found' | 'error'

export function RedirectPage() {
  const { shortUrl } = useParams<{ shortUrl: string }>()
  const [status, setStatus] = useState<Status>('loading')
  const [originalUrl, setOriginalUrl] = useState<string>('')

  useEffect(() => {
    if (!shortUrl) {
      setStatus('not-found')
      return
    }

    let cancelled = false

    async function run(url: string) {
      try {
        const link = await incrementAccess(url)
        if (cancelled) return

        setOriginalUrl(link.originalUrl)
        setStatus('redirecting')

        // Pequeno delay pra UX: usuário vê a tela de redirect por ~1s
        window.setTimeout(() => {
          if (!cancelled) window.location.replace(link.originalUrl)
        }, 1000)
      } catch (err) {
        if (cancelled) return
        if (err instanceof AxiosError && err.response?.status === 404) {
          setStatus('not-found')
        } else {
          setStatus('error')
        }
      }
    }

    run(shortUrl)

    return () => {
      cancelled = true
    }
  }, [shortUrl])

  if (status === 'not-found') {
    return <Navigate to="/not-found" replace />
  }

  return (
    <div className="min-h-screen grid place-items-center p-4">
      <div className="w-full max-w-md flex flex-col items-center gap-6 rounded-lg bg-white p-8 md:p-12 text-center">
        <Logo className="h-12" />

        {status === 'error' ? (
          <>
            <h1 className="text-xl text-gray-600">Algo deu errado</h1>
            <p className="text-md font-normal text-gray-500">
              Não foi possível processar o redirecionamento. Tente novamente em
              alguns instantes.
            </p>
          </>
        ) : (
          <>
            <h1 className="text-xl text-gray-600 flex items-center gap-2">
              <Spinner className="animate-spin" size={24} />
              Redirecionando...
            </h1>
            <p className="text-md font-normal text-gray-500">
              O link será aberto automaticamente em alguns instantes.
              <br />
              Não foi redirecionado?{' '}
              {originalUrl ? (
                <a
                  href={originalUrl}
                  className="text-blue-base underline hover:text-blue-dark"
                >
                  Acesse aqui
                </a>
              ) : (
                <a
                  href="/"
                  className="text-blue-base underline hover:text-blue-dark"
                >
                  Acesse aqui
                </a>
              )}
            </p>
          </>
        )}
      </div>
    </div>
  )
}
