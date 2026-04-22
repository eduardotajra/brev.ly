import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import * as linksApi from '../lib/links-api'

export const linksQueryKey = ['links'] as const

export function useLinks() {
  return useQuery({
    queryKey: linksQueryKey,
    queryFn: linksApi.listLinks,
  })
}

export function useCreateLink() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: linksApi.createLink,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: linksQueryKey })
    },
  })
}

export function useDeleteLink() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: linksApi.deleteLink,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: linksQueryKey })
      toast.success('Link removido')
    },
    onError: () => {
      toast.error('Erro ao remover o link')
    },
  })
}

export function useExportLinks() {
  return useMutation({
    mutationFn: linksApi.exportLinks,
    onSuccess: (data) => {
      // Abre o CSV em nova aba pra download
      window.open(data.url, '_blank', 'noopener,noreferrer')
      toast.success('CSV gerado com sucesso')
    },
    onError: () => {
      toast.error('Erro ao gerar o CSV')
    },
  })
}
