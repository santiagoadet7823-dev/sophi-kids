import { useState, useEffect, useCallback } from 'react'
import { supabase } from './supabase'
import { CATEGORIES, SEED_STORE, SEED_PRODUCTS, SEED_PROMOS, SEED_USTEDES } from './seedData'

// ── DB row ↔ JS object transforms ──────────────────────────────────────────
export const toProd = (r) => ({
  id: r.id, name: r.name, cat: r.cat, price: r.price, was: r.was,
  talles: r.talles || [], out: r.out_stock || [], badge: r.badge,
  featured: r.featured, fav: r.fav, active: r.active !== false, desc: r.description,
  imageUrl: r.image_url, imageUrls: r.image_urls || [],
})
export const fromProd = (p) => ({
  id: p.id, name: p.name, cat: p.cat, price: p.price, was: p.was,
  talles: p.talles, out_stock: p.out, badge: p.badge,
  featured: p.featured, fav: p.fav, active: p.active !== false, description: p.desc,
  image_url: p.imageUrl, image_urls: p.imageUrls,
})
export const toPromo = (r) => ({
  id: r.id, title: r.title, sub: r.sub,
  from: r.from_date, to: r.to_date, active: r.active, bg: r.bg,
})
export const toUsted = (r) => ({
  id: r.id, nm: r.nm, q: r.q, imageUrl: r.image_url, order: r.sort_order,
})
export const toStore = (r) => r ? ({
  name: r.name, tagline: r.tagline, whatsapp: r.whatsapp, instagram: r.instagram,
  heroTitle: r.hero_title, heroPromo: r.hero_promo, heroImageUrl: r.hero_image_url,
  zonaEnvio: r.zona_envio, costoEnvio: r.costo_envio, retiroLocal: r.retiro_local,
}) : null
export const fromStore = (s) => ({
  name: s.name, tagline: s.tagline, whatsapp: s.whatsapp, instagram: s.instagram,
  hero_title: s.heroTitle, hero_promo: s.heroPromo, hero_image_url: s.heroImageUrl,
  zona_envio: s.zonaEnvio, costo_envio: s.costoEnvio, retiro_local: s.retiroLocal,
})

// ── Carga inicial / seed ────────────────────────────────────────────────────
export async function seedDatabase() {
  await supabase.from('settings').upsert({ id: 'store', ...fromStore(SEED_STORE) })
  await supabase.from('products').upsert(SEED_PRODUCTS.map(fromProd))
  await supabase.from('promos').upsert(
    SEED_PROMOS.map((p) => ({ id: p.id, title: p.title, sub: p.sub, from_date: p.from, to_date: p.to, active: p.active, bg: p.bg }))
  )
  await supabase.from('ustedes').upsert(
    SEED_USTEDES.map((u) => ({ id: u.id, nm: u.nm, q: u.q, image_url: u.imageUrl, sort_order: u.order }))
  )
}

// Devuelve { store, products, promos, ustedes } con TODOS los productos
// (la tienda filtra `active` aparte; la gestión necesita verlos todos).
export async function fetchAll(seedIfEmpty = true) {
  const { data: storeRow } = await supabase.from('settings').select('*').eq('id', 'store').maybeSingle()
  if (!storeRow) {
    if (seedIfEmpty) {
      try { await seedDatabase() } catch (e) { console.warn('No se pudo sembrar la base:', e) }
      return fetchAll(false)   // un único reintento; nunca entra en loop
    }
    // Base vacía y sin permisos para sembrar (usuario anónimo): datos de ejemplo de solo lectura.
    return {
      store:    SEED_STORE,
      products: SEED_PRODUCTS.map((p) => ({ ...p, active: true })),
      promos:   SEED_PROMOS,
      ustedes:  SEED_USTEDES,
    }
  }
  const [{ data: prodRows }, { data: promoRows }, { data: ustRows }] = await Promise.all([
    supabase.from('products').select('*').order('created_at', { ascending: false }),
    supabase.from('promos').select('*'),
    supabase.from('ustedes').select('*').order('sort_order'),
  ])
  return {
    store:    toStore(storeRow),
    products: (prodRows || []).map(toProd),
    promos:   (promoRows || []).map(toPromo),
    ustedes:  (ustRows || []).map(toUsted),
  }
}

// ── CRUD (cada función sólo hace la escritura; lanza error si falla) ─────────
export async function saveProduct(prod) {
  const { error } = await supabase.from('products').upsert(fromProd(prod))
  if (error) throw error
}
export async function deleteProduct(id) {
  const { error } = await supabase.from('products').delete().eq('id', id)
  if (error) throw error
}
export async function createPromo(promo) {
  const { error } = await supabase.from('promos').insert({
    id: promo.id, title: promo.title, sub: promo.sub,
    from_date: promo.from, to_date: promo.to, active: promo.active, bg: promo.bg,
  })
  if (error) throw error
}
export async function setPromoActive(id, active) {
  const { error } = await supabase.from('promos').update({ active }).eq('id', id)
  if (error) throw error
}
export async function saveUstedEntry(entry) {
  const { error } = await supabase.from('ustedes').upsert({
    id: entry.id, nm: entry.nm, q: entry.q,
    image_url: entry.imageUrl, sort_order: entry.order,
  })
  if (error) throw error
}
export async function saveSettings(settings) {
  const { error } = await supabase.from('settings').upsert({ id: 'store', ...fromStore(settings) })
  if (error) throw error
}

// ── Hook de la Tienda pública (solo lectura, sólo productos activos) ─────────
export function useStoreData() {
  const [loading, setLoading]   = useState(true)
  const [store, setStore]       = useState(null)
  const [products, setProducts] = useState([])
  const [promos, setPromos]     = useState([])
  const [ustedes, setUstedes]   = useState([])

  const reload = useCallback(async () => {
    try {
      const d = await fetchAll()
      setStore(d.store)
      setProducts(d.products.filter((p) => p.active !== false))
      setPromos(d.promos)
      setUstedes(d.ustedes)
    } catch (e) {
      console.error('Supabase load error:', e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { reload() }, [reload])

  return { loading, store, products, promos, ustedes, reload }
}

export { CATEGORIES, SEED_STORE }
