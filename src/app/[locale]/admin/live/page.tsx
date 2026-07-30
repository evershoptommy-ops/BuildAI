import { redirect } from 'next/navigation'
import { getIsAdmin } from '@/lib/isAdmin'
import LiveUsersView from '@/components/LiveUsersView'

export const dynamic = 'force-dynamic'

export default async function AdminLivePage() {
  const isAdmin = await getIsAdmin()
  if (!isAdmin) redirect('/dashboard')
  return <LiveUsersView />
}
