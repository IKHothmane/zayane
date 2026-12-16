// Longueurs maximales et caractères autorisés, partagés entre le formulaire et l'API.
// `address` contient la ville et l'adresse (un seul champ).
export const limits = { name: 60, phone: 14, address: 200 }

/** Nom : lettres (accents, arabe…), espaces, apostrophe, point et tiret. */
export const nameChars = /[^\p{L}\p{M}\s'’.-]/gu
export const namePattern = /^[\p{L}\p{M}][\p{L}\p{M}\s'’.-]*$/u
/** Adresse : lettres, chiffres, espaces et ponctuation courante, sans < > ni caractères de contrôle. */
export const addressChars = /[^\p{L}\p{M}\p{N}\s,.'’()/#°-]/gu
export const addressPattern = /^[\p{L}\p{M}\p{N}\s,.'’()/#°-]+$/u

export const minimums = { name: 3, phone: 9, address: 2 }
export const phonePattern = /^\+?[0-9]{9,14}$/
