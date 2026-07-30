import { auth } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { bundels } from '@/data/cursussen'
import { getIsAdmin } from '@/lib/isAdmin'

function adminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  )
}

// "Premium" = geen upsell meer tonen in de sidebar. Naast legacy premium en
// alles-in-één tellen ook de track-bundels mee — consistent met
// getCursusToegang (audit 1C.3: een track-bundel-koper bleef anders "Upgraden" zien).
const PREMIUM_PRODUCTEN = ['premium', ...bundels.map(b => b.id)]

export async function GET() {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ premium: false, admin: false })

  if (await getIsAdmin()) return NextResponse.json({ premium: true, admin: true })

  const { data } = await adminClient()
    .from('user_purchases')
    .select('product')
    .eq('user_id', userId)
    .in('product', PREMIUM_PRODUCTEN)

  return NextResponse.json({ premium: (data?.length ?? 0) > 0, admin: false })
}
