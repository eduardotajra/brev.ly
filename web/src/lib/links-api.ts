import { api } from './api'
import type { Link } from '../types/link'

export async function listLinks(): Promise<Link[]> {
  const { data } = await api.get<{ links: Link[] }>('/links')
  return data.links
}

export async function createLink(payload: {
  originalUrl: string
  shortUrl: string
}): Promise<Link> {
  const { data } = await api.post<Link>('/links', payload)
  return data
}

export async function getLink(shortUrl: string): Promise<Link> {
  const { data } = await api.get<Link>(`/links/${shortUrl}`)
  return data
}

export async function incrementAccess(shortUrl: string): Promise<Link> {
  const { data } = await api.patch<Link>(`/links/${shortUrl}/access`)
  return data
}

export async function deleteLink(shortUrl: string): Promise<void> {
  await api.delete(`/links/${shortUrl}`)
}

export async function exportLinks(): Promise<{ url: string }> {
  const { data } = await api.post<{ url: string }>('/links/exports')
  return data
}
