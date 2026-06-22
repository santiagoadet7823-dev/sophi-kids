import React, { useState, useEffect, useRef } from 'react'
import { supabase } from './supabase'
import {
  fetchAll, saveProduct, deleteProduct, createPromo, setPromoActive,
  saveUstedEntry, saveSettings, CATEGORIES, SEED_STORE,
} from './storeData'
import { useTweaks, TweaksPanel, TweakSection, TweakColor, TweakRadio } from './TweaksPanel'
import { Icons } from './Icons'
import {
  TopBar, TabBar, WhatsAppFab,
  HomeScreen, CatalogScreen, ProductDetail, UstedesScreen,
} from './PublicStore'
import { CartScreen } from './Cart'
import { InstallButton } from './InstallButton'
import {
  AdminLogin, AdminDashboard, ProductForm, ProductList,
  PromosAdmin, UstedesAdmin, StoreSettings, QrScreen,
} from './Admin'

const TWEAK_DEFAULTS = {
  accent: ['#ef9bbd', '#e87aa6', '#fce6ef'],
  titleFont: 'Fredoka',
}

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

function TweaksUI({ t, setTweak }) {
  return (
    <TweaksPanel title="Tweaks">
      <TweakSection label="Color de marca" />
      <TweakColor label="Acento" value={t.accent}
        options={[
          ['#ef9bbd', '#e87aa6', '#fce6ef'],
          ['#7fc1e4', '#3e9bce', '#e3f1fa'],
          ['#91bd68', '#6fa356', '#ecf4de'],
          ['#e7af36', '#cf922a', '#fbefcf'],
        ]}
        onChange={(v) => setTweak('accent', v)} />
      <TweakSection label="Tipografía" />
      <TweakRadio label="Títulos" value={t.titleFont}
        options={['Fredoka', 'Baloo 2', 'Quicksand']}
        onChange={(v) => setTweak('titleFont', v)} />
    </TweaksPanel>
  )
}

function Loading() {
  return (
    <div className="device" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center', color: 'var(--ink-soft)' }}>
        <div style={{ fontSize: 48, marginBottom: 14 }}>🐻</div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 18 }}>Cargando Sophi Kidds…</div>
      </div>
    </div>
  )
}

export default function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS)

  // ── Datos (todos los productos; la tienda filtra `active`) ──
  const [loading, setLoading]         = useState(true)
  const [storeSettings, setSettings]  = useState(null)
  const [allProducts, setAllProducts] = useState([])
  const [promos, setPromos]           = useState([])
  const [ustedes, setUstedes]         = useState([])

  // ── Auth / panel ──
  const [authUser, setAuthUser] = useState(undefined) // undefined = desconocido
  const [view, setView]         = useState('store')   // 'store' | 'panel'
  const [screen, setScreen]     = useState('dashboard')
  const [editing, setEditing]   = useState(null)

  // ── Tienda ──
  const [tab, setTab]       = useState('home')
  const [detail, setDetail] = useState(null)
  const [filter, setFilter] = useState('all')
  const [cart, setCart]     = useState([])
  const [notes, setNotes]   = useState('')
  const [favs, setFavs]     = useState([])

  const [toast, showToast] = useToast()
  const screenRef = useRef()

  useEffect(() => {
    const r = document.documentElement
    const [a, ad, as_] = t.accent || TWEAK_DEFAULTS.accent
    r.style.setProperty('--accent', a)
    r.style.setProperty('--accent-deep', ad)
    r.style.setProperty('--accent-soft', as_)
    r.style.setProperty('--font-display', `'${t.titleFont}', system-ui, sans-serif`)
  }, [t.accent, t.titleFont])

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, s) => setAuthUser(s?.user ?? null))
    supabase.auth.getSession().then(({ data: { session } }) => setAuthUser(session?.user ?? null))
    if (/#(panel|admin)/i.test(window.location.hash)) setView('panel')
    reload()
    return () => subscription.unsubscribe()
  }, [])

  async function reload() {
    try {
      const d = await fetchAll()
      setSettings(d.store)
      setAllProducts(d.products)
      setPromos(d.promos)
      setUstedes(d.ustedes)
    } catch (e) { console.error('Supabase load error:', e) }
    finally { setLoading(false) }
  }

  // ── CRUD (panel) ──
  async function onSaveProduct(prod) {
    try { await saveProduct(prod); await reload(); setEditing(null); setScreen('list'); showToast(editing ? 'Cambios guardados ✓' : 'Producto cargado 🎉') }
    catch (e) { showToast('Error al guardar'); console.error(e) }
  }
  async function onDeleteProduct(id) {
    try { await deleteProduct(id); await reload(); setEditing(null); setScreen('list'); showToast('Producto eliminado') }
    catch { showToast('Error al eliminar') }
  }
  async function onCreatePromo(p) { try { await createPromo(p); await reload() } catch { showToast('Error al crear promo') } }
  async function onTogglePromo(id) {
    const p = promos.find((x) => x.id === id); if (!p) return
    try { await setPromoActive(id, !p.active); await reload() } catch { showToast('Error al actualizar promo') }
  }
  async function onSaveSettings(s) { await saveSettings(s); await reload() }

  function clearHash() { if (window.location.hash) history.replaceState(null, '', window.location.pathname + window.location.search) }
  function openPanel() { setView('panel') }
  function exitPanel() { setView('store'); setScreen('dashboard'); clearHash() }
  async function logout() { await supabase.auth.signOut(); exitPanel() }

  // ── Cart ──
  const cartCount = cart.reduce((s, i) => s + i.qty, 0)
  function addToCart(p, talle, qty) {
    const key = p.id + '-' + talle
    setCart((c) => {
      const ex = c.find((i) => i.key === key)
      if (ex) return c.map((i) => i.key === key ? { ...i, qty: i.qty + qty } : i)
      return [...c, { key, id: p.id, name: p.name, talle, price: p.price, qty, imageUrl: p.imageUrl }]
    })
    showToast('Agregado al carrito 🛍️')
  }
  function setQty(key, q) {
    if (q < 1) return setCart((c) => c.filter((i) => i.key !== key))
    setCart((c) => c.map((i) => i.key === key ? { ...i, qty: q } : i))
  }
  function removeItem(key) { setCart((c) => c.filter((i) => i.key !== key)) }
  function toggleFav(id)   { setFavs((f) => f.includes(id) ? f.filter((x) => x !== id) : [...f, id]) }

  function scrollTop() { if (screenRef.current) screenRef.current.scrollTop = 0 }
  function openDetail(p) { setDetail(p); scrollTop() }
  function goCat(c)      { setFilter(c || 'all'); setTab('catalog'); setDetail(null); scrollTop() }
  function goCart()      { setTab('cart');   setDetail(null); scrollTop() }
  function goTab(x)      { setTab(x);        setDetail(null); scrollTop() }

  const store = storeSettings || SEED_STORE
  const products = allProducts.filter((p) => p.active !== false) // tienda: sólo disponibles
  const data      = { categories: CATEGORIES, store, ustedes, promos }
  const adminData = { categories: CATEGORIES, store, products: allProducts, promos, ustedes }

  // ── PANEL ──────────────────────────────────────────────────────────────────
  if (view === 'panel') {
    let body
    if (authUser === undefined || (authUser && loading)) body = <Loading />
    else if (!authUser) body = <AdminLogin onExit={exitPanel} />
    else if (screen === 'dashboard')
      body = <AdminDashboard data={adminData} go={(id) => { if (id === 'add') { setEditing(null); setScreen('add') } else setScreen(id) }} onExit={exitPanel} onLogout={logout} />
    else if (screen === 'add')
      body = <ProductForm data={adminData} editing={editing} onSave={onSaveProduct} onDelete={onDeleteProduct} onCancel={() => { setEditing(null); setScreen(editing ? 'list' : 'dashboard') }} onExit={exitPanel} />
    else if (screen === 'list')
      body = <ProductList data={adminData} products={allProducts} onExit={exitPanel} onBack={() => setScreen('dashboard')} onEdit={(p) => { setEditing(p); setScreen('add') }} onAdd={() => { setEditing(null); setScreen('add') }} />
    else if (screen === 'promos')
      body = <PromosAdmin promos={promos} onCreatePromo={onCreatePromo} onTogglePromo={onTogglePromo} onBack={() => setScreen('dashboard')} onExit={exitPanel} toast={showToast} />
    else if (screen === 'ustedes')
      body = <UstedesAdmin ustedes={ustedes} onSaveEntry={saveUstedEntry} onBack={async () => { await reload(); setScreen('dashboard') }} onExit={exitPanel} toast={showToast} />
    else if (screen === 'qr')
      body = <QrScreen onBack={() => setScreen('dashboard')} onExit={exitPanel} />
    else
      body = <StoreSettings storeSettings={store} onSaveSettings={onSaveSettings} onBack={() => setScreen('dashboard')} onExit={exitPanel} toast={showToast} />

    return (
      <div className="device is-panel">
        {body}
        <Toast msg={toast} />
        <TweaksUI t={t} setTweak={setTweak} />
      </div>
    )
  }

  // ── TIENDA ─────────────────────────────────────────────────────────────────
  if (loading) return <Loading />

  let content
  if (detail) {
    content = <ProductDetail p={detail} data={data} favs={favs} onFav={toggleFav} onBack={() => setDetail(null)} onAdd={addToCart} goCart={goCart} />
  } else if (tab === 'home') {
    content = <HomeScreen data={data} products={products} favs={favs} onFav={toggleFav} onOpen={openDetail} goCat={goCat} onAdmin={openPanel} />
  } else if (tab === 'catalog') {
    content = <CatalogScreen data={data} products={products} favs={favs} onFav={toggleFav} onOpen={openDetail} filter={filter} setFilter={setFilter} />
  } else if (tab === 'ustedes') {
    content = <UstedesScreen data={data} />
  } else if (tab === 'cart') {
    content = <CartScreen data={data} cart={cart} setQty={setQty} removeItem={removeItem} notes={notes} setNotes={setNotes} goCatalog={() => goTab('catalog')} />
  }

  const showChrome = !detail

  return (
    <div className="device">
      {showChrome && <TopBar cartCount={cartCount} onCart={goCart} onSearch={() => goTab('catalog')} />}
      <div className="screen" ref={screenRef}>
        {tab === 'home' && !detail && <InstallButton appName="Sophi Kidds" />}
        {content}
      </div>
      {showChrome && tab !== 'cart' && <WhatsAppFab onClick={goCart} />}
      {showChrome && <TabBar tab={tab} setTab={goTab} cartCount={cartCount} />}
      <Toast msg={toast} />
      <TweaksUI t={t} setTweak={setTweak} />
    </div>
  )
}
