export interface User {
  name: string
  displayName: string
  email: string
  createdAt: string
  admin: boolean
  balance: number
}

export interface Order {
  key: string
  user: string
  items: Record<string, number>
  total: number
  date: string
  status?: string
}

export async function api<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`/api/${path}`, body === undefined ? undefined : {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  })
  const data = await res.json().catch(() => null)
  if (!res.ok || data === undefined) throw new Error(data?.error ?? 'ارتباط با سرور برقرار نشد.')
  return data as T
}

export const message = (e: unknown) => e instanceof Error ? e.message : 'خطا رخ داد.'
