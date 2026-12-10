import Pending from '@/components/ui/Pending'

export const metadata = {
  title: 'Conditions générales de vente',
  robots: { index: false, follow: true },
}

export default function Legal() {
  return (
    <Pending
      title="Conditions générales de vente"
      items={[
        'Commande et confirmation',
        'Prix et paiement',
        'Livraison',
        'Retours et réclamations',
      ]}
    />
  )
}
