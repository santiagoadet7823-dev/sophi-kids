export const CATEGORIES = [
  { id: 'bebes',   label: 'Bebés',   emoji: '🧸', soft: 'var(--yellow-soft)' },
  { id: 'nenas',   label: 'Nenas',   emoji: '🎀', soft: 'var(--pink-soft)' },
  { id: 'varones', label: 'Varones', emoji: '🚂', soft: 'var(--blue-soft)' },
  { id: 'bazar',   label: 'Bazar',   emoji: '🧶', soft: 'var(--green-soft)' },
  { id: 'ofertas', label: 'Ofertas', emoji: '💛', soft: 'var(--yellow-soft)' },
]

// Config por defecto de la tienda (la dueña la completa desde el panel).
export const SEED_STORE = {
  name:        'Sophi Kidds',
  tagline:     '',
  whatsapp:    '',
  instagram:   '',
  direccion:   '',
  heroTitle:   '',
  heroPromo:   '',
  heroImageUrl: null,
  zonaEnvio:   '',
  costoEnvio:  '',
  retiroLocal: '',
}

// Sin datos de ejemplo: la tienda arranca vacía y se carga desde Gestión.
export const SEED_PRODUCTS = []
export const SEED_PROMOS   = []
export const SEED_USTEDES  = []
