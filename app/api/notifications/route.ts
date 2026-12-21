import { readSiteNotice } from '@/lib/sheet'
import { parseNotice } from '@/lib/site-notice'
export async function GET() {
  try {
    return Response.json(parseNotice(await readSiteNotice()), {
      headers: { 'Cache-Control': 'public, max-age=15, s-maxage=30' },
    })
  } catch {
    return Response.json(null, { headers: { 'Cache-Control': 'no-store' } })
  }
}
