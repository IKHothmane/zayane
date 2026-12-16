import { CreditCard, PackageCheck, Truck } from 'lucide-react'
import styles from './home.module.css'

const items = [
  { label: 'Livraison gratuite partout au Maroc', Icon: Truck },
  { label: 'Paiement à la livraison', Icon: CreditCard },
  { label: 'Vérification avant paiement · Refus sans frais', Icon: PackageCheck },
]

export default function TrustBar() {
  return (
    <div className={styles.trust}>
      <ul aria-label="Livraison, paiement et retours">
        {items.map(({ label, Icon }) => (
          <li key={label}>
            <Icon size={24} strokeWidth={1.6} aria-hidden />
            <span>{label}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
