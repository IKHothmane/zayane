export type Review = { id: string; author: string; text: string; rating: number; product: string }

/** Aucune source d'avis n'existe encore : brancher ici les avis réels et vérifiés. */
export async function getReviews(): Promise<Review[]> {
  return []
}
