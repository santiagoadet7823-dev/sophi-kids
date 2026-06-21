import React, { useState, useEffect, useRef } from 'react'
import { useStoreData, CATEGORIES, SEED_STORE } from './storeData'
import { useTweaks, TweaksPanel, TweakSection, TweakColor, TweakRadio } from './TweaksPanel'
import { Icons } from './Icons'
import {
  TopBar, TabBar, WhatsAppFab,
  HomeScreen, CatalogScreen, ProductDetail, UstedesScreen,
} from './PublicStore'
import { CartScreen } from './Cart'
import { InstallButton } from './InstallButton'

const TWEAK_DEFAULTS = {
  accent: ['#ef9bbd', '#e87aa6', '#fce6ef'],
  titleFont: 'Fredoka',
}

// URL de la app de Gestión (mismo deploy, sub-ruta /gestion/)
const GESTION_URL = import.meta.env.BASE_URL + 'gestion/'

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
      <TweakColor
        label="Acento"
        value={t.accent}
        options={[
          ['#ef9bbd', '#e87aa6', '#fce6ef'],
          ['#7fc1e4', '#3e9bce', '#e3f1fa'],
          ['#91bd68', '#6fa356', '#ecf4de'],
          ['#e7af36', '#cf922a', '#fbefcf'],
        ]}
        onChange={(v) => setTweak('accent', v)}
      />
      <TweakSection label="Tipografía" />
      <TweakRadio
        label="Títulos"
        value={t.titleFont}
        options={['Fredoka', 'Baloo 2', 'Quicksand']}
        onChange={(v) => setTweak('titleFont', v)}
      />
    </TweaksPanel>
  )
}

export default function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS)
  const { loading, store, products, promos, ustedes } = useStoreData()

  const [tab, setTab]       = useState('home')
  const [detail, setDetail] = useState(null)
  const [filter, setFilter] = useState('all')

  const [cart, setCart]   = useState([])
  const [notes, setNotes] = useState('')
  const [favs, setFavs]   = useState([])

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

  // ── Cart ──────────────────────────────────────────────────────────────────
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

  const data = {
    categories: CATEGORIES,
    store:      store || SEED_STORE,
    ustedes,
    promos,
  }

  // ── Render ────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="device" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', color: 'var(--ink-soft)' }}>
          <div style={{ fontSize: 48, marginBottom: 14 }}>🐻</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 18 }}>Cargando Sophi Kidds…</div>
        </div>
      </div>
    )
  }

  let content
  if (detail) {
    content = (
      <ProductDetail p={detail} data={data} favs={favs} onFav={toggleFav}
        onBack={() => setDetail(null)} onAdd={addToCart} goCart={goCart} />
    )
  } else if (tab === 'home') {
    content = (
      <HomeScreen data={data} products={products} favs={favs} onFav={toggleFav}
        onOpen={openDetail} goCat={goCat}
        onAdmin={() => { window.location.href = GESTION_URL }}
      />
    )
  } else if (tab === 'catalog') {
    content = (
      <CatalogScreen data={data} products={products} favs={favs} onFav={toggleFav}
        onOpen={openDetail} filter={filter} setFilter={setFilter} />
    )
  } else if (tab === 'ustedes') {
    content = <UstedesScreen data={data} />
  } else if (tab === 'cart') {
    content = (
      <CartScreen data={data} cart={cart} setQty={setQty} removeItem={removeItem}
        notes={notes} setNotes={setNotes} goCatalog={() => goTab('catalog')} />
    )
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
