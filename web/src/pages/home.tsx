import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { AxiosError } from 'axios'
import { toast } from 'sonner'
import {
  Copy,
  Trash,
  DownloadSimple,
  Link as LinkIcon,
  Spinner,
} from '@phosphor-icons/react'

import { Logo } from '../components/logo'
import { Input } from '../components/input'
import { Button } from '../components/button'
import { IconButton } from '../components/icon-button'
import {
  useCreateLink,
  useDeleteLink,
  useExportLinks,
  useLinks,
} from '../hooks/use-links'

const createLinkSchema = z.object({
  originalUrl: z
    .string()
    .min(1, 'Informe a URL original')
    .url('Informe uma URL válida'),
  shortUrl: z
    .string()
    .min(3, 'Mínimo 3 caracteres')
    .max(60, 'Máximo 60 caracteres')
    .regex(
      /^[a-zA-Z0-9_-]+$/,
      'Somente letras, números, hífens e underscores',
    ),
})

type CreateLinkFormData = z.infer<typeof createLinkSchema>

export function HomePage() {
  const frontendUrl = import.meta.env.VITE_FRONTEND_URL || window.location.origin
  const domain = frontendUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')

  const createLink = useCreateLink()
  const deleteLink = useDeleteLink()
  const exportLinks = useExportLinks()
  const { data: links = [], isLoading } = useLinks()

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CreateLinkFormData>({
    resolver: zodResolver(createLinkSchema),
  })

  async function onSubmit(data: CreateLinkFormData) {
    try {
      await createLink.mutateAsync(data)
      toast.success('Link criado com sucesso')
      reset()
    } catch (err) {
      if (err instanceof AxiosError && err.response?.status === 409) {
        setError('shortUrl', { message: 'Essa URL encurtada já existe' })
      } else {
        toast.error('Erro ao criar o link')
      }
    }
  }

  async function handleCopy(shortUrl: string) {
    const fullUrl = `${frontendUrl.replace(/\/$/, '')}/${shortUrl}`
    try {
      await navigator.clipboard.writeText(fullUrl)
      toast.success('Link copiado para a área de transferência')
    } catch {
      toast.error('Não foi possível copiar o link')
    }
  }

  function handleDelete(shortUrl: string) {
    if (!window.confirm(`Deletar o link ${shortUrl}?`)) return
    deleteLink.mutate(shortUrl)
  }

  const hasLinks = links.length > 0
  const isExporting = exportLinks.isPending

  return (
    <div className="min-h-screen py-8 md:py-16 px-3">
      <div className="mx-auto w-full max-w-[980px] flex flex-col gap-6 md:gap-8">
        <Logo className="h-6 self-start md:self-auto md:h-6 md:mx-0 md:mr-auto" />

        <div className="grid md:grid-cols-[1fr_1.5fr] gap-3 md:gap-5 items-start">
          {/* Card de criação */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-5 rounded-lg bg-white p-6 md:p-8"
          >
            <h2 className="text-lg text-gray-600">Novo link</h2>

            <Input
              label="Link original"
              placeholder="www.exemplo.com.br"
              {...register('originalUrl')}
              error={errors.originalUrl?.message}
            />

            <Input
              label="Link encurtado"
              leading={`${domain}/`}
              {...register('shortUrl')}
              error={errors.shortUrl?.message}
            />

            <Button type="submit" disabled={createLink.isPending}>
              {createLink.isPending && (
                <Spinner size={16} className="animate-spin" />
              )}
              Salvar link
            </Button>
          </form>

          {/* Card de listagem */}
          <section className="flex flex-col gap-4 rounded-lg bg-white p-6 md:p-8">
            <header className="flex items-center justify-between gap-3">
              <h2 className="text-lg text-gray-600">Meus links</h2>

              <Button
                variant="secondary"
                className="h-9 px-3 text-sm"
                disabled={!hasLinks || isExporting}
                onClick={() => exportLinks.mutate()}
              >
                {isExporting ? (
                  <Spinner size={16} className="animate-spin" />
                ) : (
                  <DownloadSimple size={16} />
                )}
                Baixar CSV
              </Button>
            </header>

            <div className="border-t border-gray-200 -mx-6 md:-mx-8" />

            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-10 gap-3 text-sm text-gray-400">
                <Spinner className="animate-spin" size={24} />
                Carregando links...
              </div>
            ) : !hasLinks ? (
              <div className="flex flex-col items-center justify-center py-10 gap-3 text-xs uppercase tracking-wide text-gray-400">
                <LinkIcon size={32} />
                Ainda não existem links cadastrados
              </div>
            ) : (
              <ul className="flex flex-col -mx-2 max-h-[420px] overflow-y-auto">
                {links.map((link, index) => {
                  const fullShort = `${domain}/${link.shortUrl}`
                  const redirectUrl = `${frontendUrl.replace(/\/$/, '')}/${link.shortUrl}`
                  const isFirst = index === 0

                  return (
                    <li
                      key={link.shortUrl}
                      className={`flex items-center gap-3 md:gap-4 py-4 px-2 ${
                        isFirst ? '' : 'border-t border-gray-200'
                      }`}
                    >
                      <div className="flex-1 min-w-0">
                        <a
                          href={redirectUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block text-md font-semibold text-blue-base hover:text-blue-dark truncate"
                        >
                          {fullShort}
                        </a>
                        <span className="block text-sm text-gray-400 truncate font-normal">
                          {link.originalUrl}
                        </span>
                      </div>

                      <span className="hidden sm:block text-sm text-gray-400 whitespace-nowrap font-normal">
                        {link.accessCount}{' '}
                        {link.accessCount === 1 ? 'acesso' : 'acessos'}
                      </span>

                      <div className="flex items-center gap-1 shrink-0">
                        <IconButton
                          onClick={() => handleCopy(link.shortUrl)}
                          aria-label="Copiar link"
                          title="Copiar link"
                        >
                          <Copy size={16} />
                        </IconButton>
                        <IconButton
                          onClick={() => handleDelete(link.shortUrl)}
                          disabled={
                            deleteLink.isPending &&
                            deleteLink.variables === link.shortUrl
                          }
                          aria-label="Deletar link"
                          title="Deletar link"
                        >
                          <Trash size={16} />
                        </IconButton>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
