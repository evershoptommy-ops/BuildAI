import { currentUser } from '@clerk/nextjs/server'

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS ?? '')
  .split(',')
  .map(e => e.trim().toLowerCase())
  .filter(Boolean)

export async function getIsAdmin(): Promise<boolean> {
  // Alleen het PRIMAIRE en GEVERIFIEERDE adres telt. emailAddresses[0] is de
  // aanmaakvolgorde en kan een onbevestigd adres zijn (audit G10).
  if (ADMIN_EMAILS.length === 0) return false
  const user = await currentUser()
  const primair = user?.primaryEmailAddress
  if (!primair || primair.verification?.status !== 'verified') return false
  return ADMIN_EMAILS.includes(primair.emailAddress.toLowerCase())
}
