import { createNavigation } from 'next-intl/navigation'
import { routing } from './routing'

// Locale-bewuste vervangers voor next/link en next/navigation:
// een <Link href="/cursussen"> wordt op de Engelse site automatisch /en/cursussen
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing)
