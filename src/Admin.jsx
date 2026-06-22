import React, { useState, useRef } from 'react'
import { supabase } from './supabase'
import { Icons, fmt, ProdImg } from './Icons'
import { WordMark } from './PublicStore'
import { InstallButton } from './InstallButton'
import { QRCodeCanvas } from 'qrcode.react'

const TALLE_OPTIONS = ['0-3m','3-6m','6-9m','9-12m','12-18m','2','4','6','8','10','12','Único']

// ---- Image uploader (Firebase Storage) ----
function ImageUploader({ storagePath, currentUrl, onUpload, height = 150, label = 'Foto' }) {
  const [busy, setBusy] = useState(false)
  const inputRef = useRef(null)

  async function handle(file) {
    if (!file) return
    setBusy(true)
    try {
      const { error } = await supabase.storage.from('sophi-kids').upload(storagePath, file, { upsert: true })
      if (error) throw error
      const { data } = supabase.storage.from('sophi-kids').getPublicUrl(storagePath)
      onUpload(data.publicUrl)
    } catch (e) {
      console.error('Upload error:', e)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      style={{ position: 'relative', cursor: 'pointer', borderRadius: 14, overflow: 'hidden', height }}
      onClick={() => !busy && inputRef.current?.click()}
    >
      {currentUrl
        ? <img src={currentUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        : <div style={{ width: '100%', height: '100%', background: 'var(--cream-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 5, color: 'var(--ink-faint)', fontSize: 12, fontWeight: 700, textAlign: 'center', padding: '0 10px' }}>
            <span style={{ fontSize: 24 }}>📷</span><span>{label}</span>
          </div>
      }
      {busy && (
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(255,255,255,.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>⏳</div>
      )}
      <input ref={inputRef} type="file" accept="image/*" style={{ display: 'none' }}
        onChange={(e) => handle(e.target.files?.[0])} />
    </div>
  )
}

// ---- Shared top bar ----
function AdminTop({ title, sub, onBack, onExit }) {
  return (
    <div className="admin-top">
      {onBack
        ? <button className="admin-back" onClick={onBack}><Icons.back size={20} /></button>
        : <div className="bear" style={{ width: 38, height: 38 }}>🐻</div>}
      <div>
        <div className="at-title">{title}</div>
        {sub && <div className="at-sub">{sub}</div>}
      </div>
      <div className="sp" />
      <button className="ghost-btn" onClick={onExit}>Ver tienda</button>
    </div>
  )
}

// ---- Login ----
export function AdminLogin({ onExit }) {
  const [email, setEmail]   = useState('')
  const [pw,    setPw]      = useState('')
  const [err,   setErr]     = useState('')
  const [busy,  setBusy]    = useState(false)
  const [reset, setReset]   = useState(false)

  async function submit() {
    setErr('')
    if (!email.trim() || !pw) { setErr('Completá el email y la contraseña'); return }
    setBusy(true)
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: pw })
      if (error) throw error
      // onAuthStateChange en App.jsx detecta el nuevo usuario y cambia la vista
    } catch {
      setErr('Email o contraseña incorrectos')
    } finally {
      setBusy(false)
    }
  }

  async function doReset() {
    if (!email.trim()) { setErr('Ingresá tu email primero'); return }
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim())
      if (error) throw error
      setErr('¡Te mandamos un link al email!')
    } catch {
      setErr('No pudimos mandar el email. Revisá la dirección.')
    }
  }

  return (
    <div className="admin">
      <div className="admin-top">
        <button className="admin-back" onClick={onExit}><Icons.back size={20} /></button>
        <div className="at-title">Panel de Sophi Kidds</div>
      </div>
      <div className="admin-body">
        <div className="login-wrap">
          <div className="login-logo">
            <div className="login-bear">🐻</div>
            <WordMark small={false} />
          </div>
          <div className="login-card">
            <h2>Hola Marisol 👋</h2>
            <p>Ingresá para administrar tu tienda.</p>
            <div className="adm-field">
              <label>Email</label>
              <input className="adm-input" type="email" value={email}
                onChange={(e) => { setEmail(e.target.value); setErr('') }}
                onKeyDown={(e) => e.key === 'Enter' && submit()}
                placeholder="tu@email.com" />
            </div>
            <div className="adm-field">
              <label>Contraseña</label>
              <input className="adm-input" type="password" value={pw}
                onChange={(e) => { setPw(e.target.value); setErr('') }}
                onKeyDown={(e) => e.key === 'Enter' && submit()}
                placeholder="••••••••" />
            </div>
            {err && <div style={{ color: '#c0392b', fontSize: 12.5, marginBottom: 10, fontWeight: 700 }}>{err}</div>}
            <button className="adm-btn" disabled={busy} onClick={submit}>
              <Icons.lock size={18} /> {busy ? 'Ingresando…' : 'Ingresar'}
            </button>
          </div>
          <div className="login-hint">
            <button onClick={doReset} style={{ background: 'none', color: '#aab4be', fontSize: 12, textDecoration: 'underline' }}>
              Olvidé mi contraseña
            </button>
          </div>
          <InstallButton appName="Sophi Gestión" />
        </div>
      </div>
    </div>
  )
}

// ---- Dashboard ----
export function AdminDashboard({ data, go, onExit, onLogout }) {
  const activos  = data.products.length
  const ofertas  = data.products.filter((p) => p.was).length
  const promosOn = data.promos.filter((p) => p.active).length
  const tiles = [
    { id: 'add',     t: 'Cargar producto', s: 'Sumá una prenda nueva',   ic: <Icons.plus />,  bg: 'var(--green)',  soft: 'var(--green-soft)',  col: '#4a6a2a' },
    { id: 'list',    t: 'Mis productos',   s: `${activos} cargados`,     ic: <Icons.list />,  bg: 'var(--blue)',   soft: 'var(--blue-soft)',   col: '#2c6c8e' },
    { id: 'promos',  t: 'Promociones',     s: `${promosOn} activas`,     ic: <Icons.tag />,   bg: 'var(--pink)',   soft: 'var(--pink-soft)',   col: '#b14b75' },
    { id: 'ustedes', t: 'Galería Ustedes', s: 'Fotos de clientas',       ic: <Icons.users />, bg: 'var(--yellow)', soft: 'var(--yellow-soft)', col: '#8a6a14' },
    { id: 'tienda',  t: 'Datos de la tienda', s: 'Nombre, dirección, contacto, envíos', ic: <Icons.gear />, bg: 'var(--wood)', soft: 'var(--wood-soft)', col: '#7a4f24' },
    { id: 'qr',      t: 'Código QR',       s: 'Compartir la tienda',     ic: <span style={{ fontSize: 22 }}>📲</span>, bg: '#9b8cf0', soft: '#ece9fb', col: '#5b4bc4' },
  ]
  return (
    <div className="admin">
      <AdminTop title="Mi tienda" sub="Panel de administración" onExit={onExit} />
      <div className="admin-body">
        <div className="dash">
          <div className="dash-hello">
            <div className="hi">¡Buen día, Marisol! ☀️</div>
            <p>Tu tienda está al día. Esto es lo que tenés cargado:</p>
            <div className="dash-stats">
              <div className="st"><div className="n">{activos}</div><div className="l">Productos</div></div>
              <div className="st"><div className="n">{ofertas}</div><div className="l">En oferta</div></div>
              <div className="st"><div className="n">{promosOn}</div><div className="l">Promos activas</div></div>
            </div>
          </div>
          <InstallButton appName="Sophi Gestión" />
          <div className="dash-title">¿Qué querés hacer?</div>
          <div className="dash-grid">
            {tiles.map((t) => (
              <button key={t.id} className="dash-tile" onClick={() => go(t.id)}>
                <div className="dic" style={{ background: t.soft, color: t.col }}>{t.ic}</div>
                <div><div className="dt">{t.t}</div><div className="ds">{t.s}</div></div>
              </button>
            ))}
          </div>
          <div style={{ marginTop: 28, textAlign: 'center' }}>
            <button onClick={onLogout} style={{ color: '#aab4be', fontSize: 12.5, fontWeight: 700, textDecoration: 'underline', background: 'none' }}>
              Cerrar sesión
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ---- Product form ----
export function ProductForm({ data, editing, onSave, onCancel, onExit, onDelete }) {
  const newId = useRef('p' + Date.now())
  const [f, setF] = useState(() => editing ? { ...editing } : {
    id: null, name: '', cat: 'nenas', price: '', was: '',
    talles: [], out: [], desc: '', badge: null, featured: false, fav: false, active: true,
    imageUrl: null, imageUrls: [],
  })
  const prodId = f.id || newId.current
  const set = (k, v) => setF((s) => ({ ...s, [k]: v }))
  const setExtra = (i, url) => setF((s) => {
    const arr = [...(s.imageUrls || [])]
    arr[i] = url
    return { ...s, imageUrls: arr }
  })
  const toggleTalle = (t) =>
    setF((s) => ({ ...s, talles: s.talles.includes(t) ? s.talles.filter((x) => x !== t) : [...s.talles, t] }))

  const valid = f.name.trim() && f.price

  function save() {
    const prod = {
      ...f,
      id: prodId,
      price: parseInt(String(f.price).replace(/\D/g, '')) || 0,
      was: f.was ? (parseInt(String(f.was).replace(/\D/g, '')) || null) : null,
      badge: f.was ? 'oferta' : f.badge,
      talles: f.talles.length ? f.talles : ['Único'],
      imageUrls: f.imageUrls || [],
    }
    onSave(prod)
  }

  return (
    <div className="admin">
      <AdminTop
        title={editing ? 'Editar producto' : 'Cargar producto'}
        sub="Completá los datos"
        onBack={onCancel}
        onExit={onExit}
      />
      <div className="admin-body">
        <div className="adm-section">

          <div className="adm-card">
            <h3>Fotos del producto</h3>
            <ImageUploader
              storagePath={`products/${prodId}/main`}
              currentUrl={f.imageUrl}
              onUpload={(url) => set('imageUrl', url)}
              height={180}
              label="Tocá para subir la foto principal"
            />
            <div className="upload-grid" style={{ marginTop: 9 }}>
              {[0, 1, 2].map((i) => (
                <ImageUploader
                  key={i}
                  storagePath={`products/${prodId}/extra_${i}`}
                  currentUrl={f.imageUrls?.[i] || null}
                  onUpload={(url) => setExtra(i, url)}
                  height={80}
                  label="+"
                />
              ))}
            </div>
          </div>

          <div className="adm-card">
            <h3>Datos principales</h3>
            <div className="adm-field">
              <label>Nombre del producto</label>
              <input className="adm-input" value={f.name}
                onChange={(e) => set('name', e.target.value)}
                placeholder="Ej: Vestido lino verde campo" />
            </div>
            <div className="adm-field">
              <label>Categoría</label>
              <select className="adm-select" value={f.cat} onChange={(e) => set('cat', e.target.value)}>
                {data.categories.filter((c) => c.id !== 'ofertas').map((c) => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
            </div>
            <div className="row2">
              <div className="adm-field">
                <label>Precio</label>
                <input className="adm-input" inputMode="numeric" value={f.price}
                  onChange={(e) => set('price', e.target.value)} placeholder="$ 0" />
              </div>
              <div className="adm-field">
                <label>Precio anterior <span style={{ color: '#aab4be', fontWeight: 600 }}>(oferta)</span></label>
                <input className="adm-input" inputMode="numeric" value={f.was || ''}
                  onChange={(e) => set('was', e.target.value)} placeholder="Opcional" />
              </div>
            </div>
          </div>

          <div className="adm-card">
            <h3>Talles disponibles</h3>
            <div className="talle-pick">
              {TALLE_OPTIONS.map((t) => (
                <button key={t} className={'tp' + (f.talles.includes(t) ? ' on' : '')}
                  onClick={() => toggleTalle(t)}>{t}</button>
              ))}
            </div>
          </div>

          <div className="adm-card">
            <h3>Descripción</h3>
            <textarea className="adm-textarea" value={f.desc}
              onChange={(e) => set('desc', e.target.value)}
              placeholder="Contale a tus clientas sobre la tela, el calce, los detalles..." />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 16 }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: 14 }}>Mostrar en destacados</div>
                <div style={{ fontSize: 11.5, color: '#8a97a3' }}>Aparece en la portada del inicio</div>
              </div>
              <button className={'toggle-pill' + (f.featured ? ' on' : '')} onClick={() => set('featured', !f.featured)}><i /></button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--line)' }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: 14 }}>Disponible en la tienda</div>
                <div style={{ fontSize: 11.5, color: '#8a97a3' }}>Si lo apagás, no se muestra a las clientas</div>
              </div>
              <button className={'toggle-pill' + (f.active !== false ? ' on' : '')} onClick={() => set('active', f.active === false)}><i /></button>
            </div>
          </div>

          {editing && (
            <button className="adm-btn danger" style={{ marginBottom: 8 }} onClick={() => onDelete(f.id)}>
              <Icons.trash size={18} /> Eliminar producto
            </button>
          )}
        </div>
      </div>
      <div className="adm-foot-bar">
        <button className="adm-btn soft" onClick={onCancel}>Cancelar</button>
        <button className="adm-btn green" disabled={!valid} style={{ opacity: valid ? 1 : .5 }} onClick={save}>
          <Icons.check size={18} /> {editing ? 'Guardar cambios' : 'Guardar producto'}
        </button>
      </div>
    </div>
  )
}

// ---- Product list ----
export function ProductList({ data, products, onEdit, onAdd, onExit, onBack }) {
  const [filter, setFilter] = useState('all')
  const cats = [{ id: 'all', label: 'Todas' }, ...data.categories.filter((c) => c.id !== 'ofertas')]
  const list = filter === 'all' ? products : products.filter((p) => p.cat === filter)

  return (
    <div className="admin">
      <AdminTop title="Mis productos" sub={`${products.length} en la tienda`} onBack={onBack} onExit={onExit} />
      <div className="admin-body">
        <div className="adm-section">
          <div className="filter-row" style={{ position: 'static', padding: '0 0 14px', background: 'none', border: 'none', backdropFilter: 'none' }}>
            {cats.map((c) => (
              <button key={c.id}
                className={'fchip' + (filter === c.id ? ' is-on' : '')}
                style={filter === c.id ? { background: 'var(--wood-dark)' } : {}}
                onClick={() => setFilter(c.id)}>{c.label}</button>
            ))}
          </div>
          {list.map((p) => (
            <div className="adm-prod" key={p.id}>
              <ProdImg url={p.imageUrl} alt={p.name} />
              <div className="ap-info">
                <div className="nm">{p.name}</div>
                <div className="meta">{data.categories.find((c) => c.id === p.cat)?.label} · Talles {p.talles.join(', ')}</div>
                <div className="ap-price">
                  {fmt(p.price)}
                  {p.was && <span style={{ color: '#aab4be', textDecoration: 'line-through', fontSize: 12, marginLeft: 6 }}>{fmt(p.was)}</span>}
                </div>
              </div>
              <div className="ap-actions">
                <button onClick={() => onEdit(p)}><Icons.edit size={17} /></button>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="adm-foot-bar">
        <button className="adm-btn green" onClick={onAdd}><Icons.plus size={18} /> Cargar nuevo producto</button>
      </div>
    </div>
  )
}

// ---- Promos ----
export function PromosAdmin({ promos, onCreatePromo, onTogglePromo, onBack, onExit, toast }) {
  const [creating, setCreating] = useState(false)
  const [nf, setNf] = useState({ title: '', sub: '', from: '', to: '' })

  function create() {
    if (!nf.title.trim()) return
    onCreatePromo({
      id: 'pr' + Date.now(),
      ...nf,
      active: true,
      bg: 'linear-gradient(120deg, #91bd68, #6fa356)',
    })
    setNf({ title: '', sub: '', from: '', to: '' })
    setCreating(false)
    toast('Promo creada 🎉')
  }

  return (
    <div className="admin">
      <AdminTop title="Promociones" sub="Banners y ofertas" onBack={onBack} onExit={onExit} />
      <div className="admin-body">
        <div className="adm-section">
          {!creating && (
            <button className="adm-btn green" style={{ marginBottom: 16 }} onClick={() => setCreating(true)}>
              <Icons.plus size={18} /> Crear nueva promo
            </button>
          )}
          {creating && (
            <div className="adm-card">
              <h3>Nueva promoción</h3>
              <div className="adm-field"><label>Título</label>
                <input className="adm-input" value={nf.title}
                  onChange={(e) => setNf({ ...nf, title: e.target.value })}
                  placeholder="Ej: Semana del Bebé" /></div>
              <div className="adm-field"><label>Descripción</label>
                <input className="adm-input" value={nf.sub}
                  onChange={(e) => setNf({ ...nf, sub: e.target.value })}
                  placeholder="Ej: 20% OFF en toda la categoría" /></div>
              <div className="row2">
                <div className="adm-field"><label>Desde</label>
                  <input className="adm-input" value={nf.from}
                    onChange={(e) => setNf({ ...nf, from: e.target.value })} placeholder="10 jun" /></div>
                <div className="adm-field"><label>Hasta</label>
                  <input className="adm-input" value={nf.to}
                    onChange={(e) => setNf({ ...nf, to: e.target.value })} placeholder="16 jun" /></div>
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                <button className="adm-btn soft" onClick={() => setCreating(false)}>Cancelar</button>
                <button className="adm-btn green" onClick={create}><Icons.check size={18} /> Crear</button>
              </div>
            </div>
          )}
          {promos.map((p) => (
            <div className="promo-card-adm" key={p.id}>
              <div className="pc-top" style={{ background: p.bg }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 17 }}>{p.title}</div>
                <div style={{ fontSize: 12.5, opacity: .95, marginTop: 2 }}>{p.sub}</div>
              </div>
              <div className="pc-bot">
                <div className="when">
                  <Icons.clock size={13} style={{ verticalAlign: -2, marginRight: 4 }} />
                  {p.from} – {p.to}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                  <span style={{ fontSize: 12, fontWeight: 800, color: p.active ? 'var(--green)' : '#aab4be' }}>
                    {p.active ? 'Activa' : 'Pausada'}
                  </span>
                  <button className={'toggle-pill' + (p.active ? ' on' : '')} onClick={() => onTogglePromo(p.id)}><i /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ---- Galería Ustedes ----
export function UstedesAdmin({ ustedes, onSaveEntry, onBack, onExit, toast }) {
  const [entries, setEntries] = useState(ustedes.map((u) => ({ ...u })))
  const [saving, setSaving] = useState(false)

  function updateEntry(id, field, val) {
    setEntries((es) => es.map((e) => e.id === id ? { ...e, [field]: val } : e))
  }

  function updateEntryUrl(id, url) {
    setEntries((es) => es.map((e) => e.id === id ? { ...e, imageUrl: url } : e))
  }

  async function saveAll() {
    setSaving(true)
    try {
      for (const e of entries) await onSaveEntry(e)
      toast('Galería guardada 💛')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="admin">
      <AdminTop title="Galería Ustedes" sub="Fotos de clientas felices" onBack={onBack} onExit={onExit} />
      <div className="admin-body">
        <div className="adm-section">
          <div className="adm-card">
            <h3>Fotos y reseñas 💛</h3>
            <p style={{ color: '#8a97a3', fontSize: 12.5, margin: '-6px 0 14px' }}>
              Estas fotos aparecen en la sección "Ustedes" de tu tienda.
            </p>
            {entries.map((u) => (
              <div key={u.id} style={{ display: 'flex', gap: 12, marginBottom: 16, alignItems: 'flex-start' }}>
                <div style={{ width: 72, flexShrink: 0 }}>
                  <ImageUploader
                    storagePath={`ustedes/${u.id}`}
                    currentUrl={u.imageUrl}
                    onUpload={(url) => updateEntryUrl(u.id, url)}
                    height={72}
                    label="+"
                  />
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 7 }}>
                  <input className="adm-input" value={u.nm}
                    onChange={(e) => updateEntry(u.id, 'nm', e.target.value)}
                    placeholder="Nombre" style={{ fontSize: 13 }} />
                  <textarea className="adm-textarea" value={u.q}
                    onChange={(e) => updateEntry(u.id, 'q', e.target.value)}
                    placeholder="Reseña" style={{ minHeight: 52, fontSize: 12 }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="adm-foot-bar">
        <button className="adm-btn soft" onClick={onBack}>Volver</button>
        <button className="adm-btn green" disabled={saving} onClick={saveAll}>
          <Icons.check size={18} /> {saving ? 'Guardando…' : 'Guardar galería'}
        </button>
      </div>
    </div>
  )
}

// ---- Datos de la tienda (todo lo que ven las clientas) ----
export function StoreSettings({ storeSettings, onSaveSettings, onBack, onExit, toast }) {
  const [v, setV] = useState({
    name:        storeSettings.name        || '',
    direccion:   storeSettings.direccion   || '',
    whatsapp:    storeSettings.whatsapp     || '',
    instagram:   storeSettings.instagram    || '',
    heroTitle:   storeSettings.heroTitle    || '',
    heroPromo:   storeSettings.heroPromo    || '',
    heroImageUrl: storeSettings.heroImageUrl || null,
    zonaEnvio:   storeSettings.zonaEnvio    || '',
    costoEnvio:  storeSettings.costoEnvio   || '',
    retiroLocal: storeSettings.retiroLocal  || '',
  })
  const [saving, setSaving] = useState(false)
  const set = (k, val) => setV((s) => ({ ...s, [k]: val }))

  async function save() {
    setSaving(true)
    try {
      await onSaveSettings({ ...v, whatsapp: (v.whatsapp || '').replace(/[^0-9]/g, '') })
      toast('Datos guardados ✓')
      onBack()
    } catch { toast('Error al guardar') }
    finally { setSaving(false) }
  }

  return (
    <div className="admin">
      <AdminTop title="Datos de la tienda" sub="Lo que ven tus clientas" onBack={onBack} onExit={onExit} />
      <div className="admin-body">
        <div className="adm-section">
          <div className="adm-card">
            <h3>Foto de portada</h3>
            <ImageUploader storagePath="settings/hero" currentUrl={v.heroImageUrl}
              onUpload={(url) => set('heroImageUrl', url)} height={150} label="Tocá para subir la portada" />
          </div>
          <div className="adm-card">
            <h3>Identidad</h3>
            <div className="adm-field"><label>Nombre de la tienda</label>
              <input className="adm-input" value={v.name} onChange={(e) => set('name', e.target.value)} placeholder="Sophi Kidds" /></div>
            <div className="adm-field"><label>Título de portada</label>
              <input className="adm-input" value={v.heroTitle} onChange={(e) => set('heroTitle', e.target.value)} placeholder="Ropita con amor para los más chiquitos" /></div>
            <div className="adm-field"><label>Promo de portada</label>
              <input className="adm-input" value={v.heroPromo} onChange={(e) => set('heroPromo', e.target.value)} placeholder="3 cuotas sin interés" /></div>
          </div>
          <div className="adm-card">
            <h3>Contacto</h3>
            <div className="adm-field"><label>WhatsApp <span style={{ color: '#aab4be', fontWeight: 600 }}>(con código de país)</span></label>
              <input className="adm-input" inputMode="numeric" value={v.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} placeholder="5493877404245" /></div>
            <div className="adm-field"><label>Instagram</label>
              <input className="adm-input" value={v.instagram} onChange={(e) => set('instagram', e.target.value)} placeholder="@sophi.kidds" /></div>
            <div className="adm-field"><label>Dirección</label>
              <input className="adm-input" value={v.direccion} onChange={(e) => set('direccion', e.target.value)} placeholder="Calle 123, Ciudad" /></div>
          </div>
          <div className="adm-card">
            <h3>Envíos</h3>
            <div className="adm-field"><label>Zona de cobertura</label>
              <input className="adm-input" value={v.zonaEnvio} onChange={(e) => set('zonaEnvio', e.target.value)} placeholder="Todo el país" /></div>
            <div className="adm-field"><label>Costo de envío</label>
              <input className="adm-input" value={v.costoEnvio} onChange={(e) => set('costoEnvio', e.target.value)} placeholder="A coordinar según destino" /></div>
            <div className="adm-field"><label>Retiro en local</label>
              <input className="adm-input" value={v.retiroLocal} onChange={(e) => set('retiroLocal', e.target.value)} placeholder="Retiro sin cargo" /></div>
          </div>
        </div>
      </div>
      <div className="adm-foot-bar">
        <button className="adm-btn soft" onClick={onBack}>Volver</button>
        <button className="adm-btn green" disabled={saving} onClick={save}>
          <Icons.check size={18} /> {saving ? 'Guardando…' : 'Guardar'}
        </button>
      </div>
    </div>
  )
}

// ---- Código QR para compartir la tienda ----
export function QrScreen({ onBack, onExit }) {
  const url = window.location.origin + import.meta.env.BASE_URL
  const wrap = useRef(null)
  function download() {
    const canvas = wrap.current?.querySelector('canvas')
    if (!canvas) return
    const a = document.createElement('a')
    a.href = canvas.toDataURL('image/png')
    a.download = 'sophi-kidds-qr.png'
    a.click()
  }
  return (
    <div className="admin">
      <AdminTop title="Código QR" sub="Para que tus clientas entren a la tienda" onBack={onBack} onExit={onExit} />
      <div className="admin-body">
        <div className="adm-section">
          <div className="adm-card" style={{ textAlign: 'center' }}>
            <h3>Escaneá para entrar a la tienda</h3>
            <p style={{ color: '#8a97a3', fontSize: 12.5, margin: '-6px 0 16px' }}>
              Mostrales este código a tus clientas: lo escanean con la cámara del celular y entran directo a la tienda.
            </p>
            <div ref={wrap} style={{ display: 'inline-block', background: '#fff', padding: 16, borderRadius: 18, boxShadow: 'var(--shadow-sm)' }}>
              <QRCodeCanvas value={url} size={224} fgColor="#4a3526" level="M" />
            </div>
            <div style={{ fontSize: 12, color: '#8a97a3', marginTop: 14, wordBreak: 'break-all' }}>{url}</div>
          </div>
          <button className="adm-btn green" onClick={download}><Icons.image size={18} /> Descargar QR</button>
        </div>
      </div>
    </div>
  )
}
