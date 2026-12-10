import Pending from '@/components/ui/Pending'

export const metadata = { title: 'Mentions légales', robots: { index: false, follow: true } }

export default function Legal() {
  return (
    <Pending
      title="Mentions légales"
      items={[
        'Raison sociale et forme juridique',
        'Adresse et identifiants légaux',
        'Responsable de la publication',
        'Hébergeur',
      ]}
    />
  )
}
