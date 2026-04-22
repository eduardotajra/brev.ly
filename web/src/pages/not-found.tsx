import { Link } from 'react-router-dom'
import { LinkBreak } from '@phosphor-icons/react'

export function NotFoundPage() {
  return (
    <div className="min-h-screen grid place-items-center p-4">
      <div className="w-full max-w-md flex flex-col items-center gap-6 rounded-lg bg-white p-8 md:p-12 text-center">
        <LinkBreak size={64} className="text-blue-base" weight="bold" />

        <h1 className="text-xl text-gray-600">Link não encontrado</h1>

        <p className="text-md font-normal text-gray-500">
          O link que você está tentando acessar não existe, foi removido ou é
          uma URL inválida. Saiba mais em{' '}
          <Link to="/" className="text-blue-base underline hover:text-blue-dark">
            brev.ly
          </Link>
          .
        </p>
      </div>
    </div>
  )
}
