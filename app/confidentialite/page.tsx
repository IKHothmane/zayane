import Pending from '@/components/ui/Pending'

export const metadata = {
  title: 'Politique de confidentialité',
  robots: { index: false, follow: true },
}

export default function Legal() {
  return (
    <Pending
      title="Politique de confidentialité"
      items={[
        'Données collectées (commandes, newsletter)',
        'Finalités et durée de conservation',
        'Vos droits (loi marocaine 09-08)',
        'Contact pour les demandes',
      ]}
    />
  )
}
