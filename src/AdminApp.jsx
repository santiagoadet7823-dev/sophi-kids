import React, { useState, useEffect, useRef } from 'react'
import { supabase } from './supabase'
import {
  fetchAll, saveProduct, deleteProduct, createPromo, setPromoActive,
  saveUstedEntry, saveSettings, CATEGORIES, SEED_STORE,
} from './storeData'
import { Icons } from './Icons'
import {
  AdminLogin, AdminDashboard, ProductForm, ProductList,
  PromosAdmin, UstedesAdmin, SimpleEditor,
} from './Admin'

// URL de la Tienda pública (raíz del mismo deploy)
const TIENDA_URL = import.meta.env.BASE_URL

function useToast() {
  const [msg, setMsg] = useState(null)
  const ref = useRef()
  const show = (m) => {
    setMsg(m)
    clearTimeout(ref.current)
    ref.current = setTimeout(() => setMsg(null), 2200)
  }
  return [msg, show]
}

function Toast({ msg }) {
  return (
    <div className={'toast' + (msg ? ' show' : '')}>
      {msg && <><Icons.check size={18} /> {msg}</>}
    </div>
  )
}

export default function AdminApp() {
  const [authUser, setAuthUser] = useState(undefined) // undefined = desconocido, null = sin sesión
  const [loading, setLoading]   = useState(true)

  const [storeSettings, setStoreSettings] = useState(null)
  const [products, setProducts] = useState([])
  const [promos, setPromos]     = useState([])
  const [ustedes, setUstedes]   = useState([])

  const [screen, setScreen]   = useState('dashboard')
  const [editing, setEditing] = useState(null)

  const [toast, showToast] = useToast()

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setAuthUser(session?.user ?? null)
    })
    supabase.auth.getSession().then(({ data: { session } }) => {
      setAuthUser(session?.user ?? null)
    })
    return () => subscription.unsubscribe()
  }, [])

  async function reload() {
    try {
      const d = await fetchAll()
      setStoreSettings(d.store)
      setProducts(d.products)
      setPromos(d.promos)
      setUstedes(d.ustedes)
    } catch (e) {
      console.error('Supabase load error:', e)
    } finally {
      setLoading(false)
    }
  }

  // Carga los datos una vez que hay sesión.
  useEffect(() => { if (authUser) reload() }, [authUser])

  // ── CRUD ────────────────────────────────────────────────────────────────
  async function onSaveProduct(prod) {
    try {
      await saveProduct(prod)
      await reload()
      setEditing(null)
      setScreen('list')
      showToast(editing ? 'Cambios guardados ✓' : 'Producto cargado 🎉')
    } catch (e) { showToast('Error al guardar'); console.error(e) }
  }
  async function onDeleteProduct(id) {
    try {
      await deleteProduct(id)
      await reload()
      setEditing(null)
      setScreen('list')
      showToast('Producto eliminado')
    } catch { showToast('Error al eliminar') }
  }
  async function onCreatePromo(promo) {
    try { await createPromo(promo); await reload() }
    catch { showToast('Error al crear promo') }
  }
  async function onTogglePromo(id) {
    const p = promos.find((x) => x.id === id)
    if (!p) return
    try { await setPromoActive(id, !p.active); await reload() }
    catch { showToast('Error al actualizar promo') }
  }
  async function onSaveSettings(settings) {
    await saveSettings(settings)
    await reload()
  }

  async function logout() {
    await supabase.auth.signOut()
    setScreen('dashboard')
  }

  const exit = () => { window.location.href = TIENDA_URL }

  const data = {
    categories: CATEGORIES,
    store:      storeSettings || SEED_STORE,
    products,
    promos,
    ustedes,
  }

  // ── Render ────────────────────────────────────────────────────────────────
  if (authUser === undefined) {
    return (
      <div className="device" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', color: 'var(--ink-soft)' }}>
          <div style={{ fontSize: 48, marginBottom: 14 }}>🐻</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 18 }}>Cargando…</div>
        </div>
      </div>
    )
  }

  if (!authUser) {
    return (
      <div className="device">
        <AdminLogin onExit={exit} />
        <Toast msg={toast} />
      </div>
    )
  }

  if (loading) {
    return (
      <div className="device" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', color: 'var(--ink-soft)' }}>
          <div style={{ fontSize: 48, marginBottom: 14 }}>🐻</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 18 }}>Cargando tu tienda…</div>
        </div>
      </div>
    )
  }

  let body
  if (screen === 'dashboard')
    body = (
      <AdminDashboard
        data={data}
        go={(id) => { if (id === 'add') { setEditing(null); setScreen('add') } else setScreen(id) }}
        onExit={exit}
        onLogout={logout}
      />
    )
  else if (screen === 'add')
    body = (
      <ProductForm
        data={data}
        editing={editing}
        onSave={onSaveProduct}
        onDelete={onDeleteProduct}
        onCancel={() => { setEditing(null); setScreen(editing ? 'list' : 'dashboard') }}
        onExit={exit}
      />
    )
  else if (screen === 'list')
    body = (
      <ProductList
        data={data}
        products={products}
        onExit={exit}
        onBack={() => setScreen('dashboard')}
        onEdit={(p) => { setEditing(p); setScreen('add') }}
        onAdd={() => { setEditing(null); setScreen('add') }}
      />
    )
  else if (screen === 'promos')
    body = (
      <PromosAdmin
        promos={promos}
        onCreatePromo={onCreatePromo}
        onTogglePromo={onTogglePromo}
        onBack={() => setScreen('dashboard')}
        onExit={exit}
        toast={showToast}
      />
    )
  else if (screen === 'ustedes')
    body = (
      <UstedesAdmin
        ustedes={ustedes}
        onSaveEntry={saveUstedEntry}
        onBack={async () => { await reload(); setScreen('dashboard') }}
        onExit={exit}
        toast={showToast}
      />
    )
  else
    body = (
      <SimpleEditor
        kind={screen === 'envios' ? 'envios' : 'textos'}
        storeSettings={storeSettings || SEED_STORE}
        onSaveSettings={onSaveSettings}
        onBack={() => setScreen('dashboard')}
        onExit={exit}
        toast={showToast}
      />
    )

  return (
    <div className="device">
      {body}
      <Toast msg={toast} />
    </div>
  )
}
