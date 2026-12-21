'use server'
import { isAdmin } from '@/lib/admin'
import { readSiteNotice, writeSiteNotice } from '@/lib/sheet'
import { parseNotice } from '@/lib/site-notice'

export async function manageNotice(
  input?: { message: string; slug: string; expires: number } | null,
) {
  if (!(await isAdmin())) return { error: 'Reconnectez-vous à l’administration.' }
  try {
    if (input === undefined) return { notice: parseNotice(await readSiteNotice()) }
    const notice = input === null ? null : parseNotice({ ...input, id: crypto.randomUUID() })
    if (input !== null && !notice)
      return { error: 'Vérifiez le texte, le modèle et la date de fin.' }
    await writeSiteNotice(notice)
    return { notice }
  } catch {
    return {
      error:
        'Notifications indisponibles. Vérifiez la configuration et la version du script Google.',
    }
  }
}
