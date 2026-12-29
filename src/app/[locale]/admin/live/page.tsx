import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getIsAdmin } from '@/lib/isAdmin'
import LiveUsersView from '@/components/LiveUsersView'

export const metadata: Metadata = { title: 'Live', robots: { index: false, follow: false } }


export const dynamic = 'force-dynamic'

export default async function AdminLivePage() {
  const isAdmin = await getIsAdmin()
  if (!isAdmin) redirect('/dashboard')
  return <LiveUsersView />
}
