import React, { useState } from 'react'
import { Icons, fmt, ProdImg } from './Icons'

export function WordMark({ small }) {
  const colors = ['a', 'b', 'c', 'd']
  const render = (txt, offset = 0) =>
    txt.split('').map((ch, i) => (
      <span key={i} className={colors[(i + offset) % 4]}>{ch}</span>
    ))
  return (
    <div className="wordmark">
      <span>{render('Sophi')} {render('Kidds', 1)}</span>
      {small !== false && <small>Indumentaria infantil</small>}
    </div>
  )
}

export function TopBar({ cartCount, onCart, onSearch }) {
  return (
    <div className="topbar">
      <div className="bear">🐻</div>
      <WordMark />
      <div className="sp" />
      <button className="icon-btn" onClick={onSearch} aria-label="Buscar"><Icons.search /></button>
      <button className="icon-btn" onClick={onCart} aria-label="Carrito">
        <Icons.bag />
        {cartCount > 0 && <span className="badge">{cartCount}</span>}
      </button>
    </div>
  )
}

export function TabBar({ tab, setTab, cartCount }) {
  const items = [
    { id: 'home',    label: 'Inicio',   icon: Icons.home },
    { id: 'catalog', label: 'Tienda',   icon: Icons.shop },
    { id: 'ustedes', label: 'Ustedes',  icon: Icons.users },
    { id: 'cart',    label: 'Carrito',  icon: Icons.bag, badge: cartCount },
  ]
  return (
    <div className="tabbar">
      {items.map((it) => {
        const Icon = it.icon
        return (
          <button key={it.id} className={'tab' + (tab === it.id ? ' is-on' : '')} onClick={() => setTab(it.id)}>
            <Icon size={23} />
            <span>{it.label}</span>
            {it.badge > 0 && <span className="tbadge">{it.badge}</span>}
          </button>
        )
      })}
    </div>
  )
}

export function WhatsAppFab({ onClick }) {
  return (
    <button className="fab" onClick={onClick} aria-label="WhatsApp">
      <Icons.wa size={28} />
    </button>
  )
}

export function ProductCard({ p, onOpen, onFav, favs }) {
  const isFav = favs.includes(p.id)
  return (
    <div className="pcard" onClick={() => onOpen(p)}>
      <div className="ph">
        <ProdImg url={p.imageUrl} alt={p.name} />
        {p.badge === 'nuevo'  && <span className="tag nuevo">NUEVO</span>}
        {p.badge === 'oferta' && <span className="tag oferta">OFERTA</span>}
        <button
          className={'heart' + (isFav ? ' on' : '')}
          onClick={(e) => { e.stopPropagation(); onFav(p.id) }}
        >
          <Icons.heart size={17} fill={isFav ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="info">
        <div className="name">{p.name}</div>
        <div className="talles">Talles {p.talles.join(' · ')}</div>
        <div className="price-row">
          <span className="price">{fmt(p.price)}</span>
          {p.was && <span className="was">{fmt(p.was)}</span>}
        </div>
      </div>
    </div>
  )
}

export function Footer({ data, onAdmin }) {
  const s = data.store
  const lugar = [s.direccion, s.instagram].filter(Boolean).join(' · ') || 'Argentina'
  return (
    <div className="foot">
      <div className="fm">{s.name || 'Sophi Kidds'} 🐻</div>
      <p>Una tienda hecha con amor para acompañar a los más chiquitos. Atención personalizada por WhatsApp.</p>
      <div className="rows">
        <div className="frow"><span className="fic"><Icons.truck size={17} /></span> Envíos {s.zonaEnvio || 'a coordinar'}</div>
        <div className="frow"><span className="fic"><Icons.chat  size={17} /></span> Consultas y pedidos por WhatsApp</div>
        <div className="frow"><span className="fic"><Icons.pin   size={17} /></span> {lugar}</div>
      </div>
      {onAdmin && (
        <button className="foot-lock" onClick={onAdmin} aria-label="Ingresar al panel" title="Ingresar">
          <Icons.lock size={13} />
        </button>
      )}
    </div>
  )
}

export function HomeScreen({ data, products, favs, onFav, onOpen, goCat, onAdmin }) {
  const featured    = products.filter((p) => p.featured)
  const activePromo = data.promos.find((pr) => pr.active)

  return (
    <div>
      {/* Hero */}
      <div className="hero">
        <ProdImg url={data.store.heroImageUrl} alt="Banner" />
        <div className="hero-tag"><Icons.sparkle size={14} /> {data.store.heroPromo}</div>
        <div className="hero-copy">
          <h2>{data.store.heroTitle}</h2>
          <button className="btn" onClick={() => goCat('nenas')}>Ver la colección</button>
        </div>
      </div>

      <div className="section-gap" />

      {/* Categorías */}
      <div className="section-head">
        <h3 className="h-section">Categorías</h3>
      </div>
      <div className="cat-row">
        {data.categories.map((c) => (
          <button key={c.id} className="cat-chip" onClick={() => goCat(c.id)}>
            <div className="disc" style={{ background: c.soft }}>
              <span style={{ fontSize: 26 }}>{c.emoji}</span>
            </div>
            <span>{c.label}</span>
          </button>
        ))}
      </div>

      <div className="section-gap" />

      {/* Promo strip */}
      {activePromo && (
        <div className="promo-strip">
          <span className="ic">🎉</span>
          <div>
            <div className="t">{activePromo.title}</div>
            <div className="s">{activePromo.sub} · hasta {activePromo.to}</div>
          </div>
        </div>
      )}

      <div className="section-gap" />

      {/* Destacados */}
      <div className="section-head">
        <div>
          <div className="eyebrow">Elegidos por Marisol</div>
          <h3 className="h-section">Destacados</h3>
        </div>
        <span className="link" onClick={() => goCat('all')}>Ver todo</span>
      </div>
      <div className="grid" style={{ paddingTop: 2 }}>
        {featured.map((p) => (
          <ProductCard key={p.id} p={p} onOpen={onOpen} onFav={onFav} favs={favs} />
        ))}
      </div>

      {/* Ustedes preview */}
      <div className="section-head" style={{ marginTop: 6 }}>
        <div>
          <div className="eyebrow">Nos eligen cada día</div>
          <h3 className="h-section">Ustedes 💛</h3>
        </div>
      </div>
      <div className="ust-row">
        {data.ustedes.slice(0, 5).map((u) => (
          <div className="ust-card" key={u.id}>
            <ProdImg url={u.imageUrl} alt={u.nm} />
            <div className="cap">
              <div className="nm">{u.nm}</div>
              <div className="stars">★★★★★</div>
              <div className="q">{u.q}</div>
            </div>
          </div>
        ))}
      </div>

      <Footer data={data} onAdmin={onAdmin} />
    </div>
  )
}

export function CatalogScreen({ data, products, favs, onFav, onOpen, filter, setFilter }) {
  const cats = [{ id: 'all', label: 'Todo' }, ...data.categories]
  let list = products
  if (filter === 'ofertas')     list = products.filter((p) => p.was)
  else if (filter !== 'all')    list = products.filter((p) => p.cat === filter)

  return (
    <div>
      <div className="filter-row">
        {cats.map((c) => (
          <button
            key={c.id}
            className={'fchip' + (filter === c.id ? ' is-on' : '')}
            onClick={() => setFilter(c.id)}
          >
            {c.label}
          </button>
        ))}
      </div>
      <div style={{ padding: '14px 16px 2px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <h3 className="h-section" style={{ fontSize: 19 }}>
          {filter === 'all' ? 'Toda la tienda' : cats.find((c) => c.id === filter)?.label}
        </h3>
        <span style={{ fontSize: 13, color: 'var(--ink-soft)', fontWeight: 700 }}>{list.length} productos</span>
      </div>
      {list.length === 0 ? (
        <div className="empty">
          <div className="em">🧺</div>
          <h3>Sin productos por ahora</h3>
          <p>Pronto vamos a cargar novedades en esta categoría.</p>
        </div>
      ) : (
        <div className="grid">
          {list.map((p) => (
            <ProductCard key={p.id} p={p} onOpen={onOpen} onFav={onFav} favs={favs} />
          ))}
        </div>
      )}
      <div style={{ height: 20 }} />
    </div>
  )
}

export function ProductDetail({ p, data, favs, onFav, onBack, onAdd, goCart }) {
  const [talle, setTalle] = useState(p.talles.find((t) => !p.out.includes(t)) || p.talles[0])
  const [qty,   setQty]   = useState(1)
  const [dot,   setDot]   = useState(0)
  const off = p.was ? Math.round((1 - p.price / p.was) * 100) : 0
  const catLabel = data.categories.find((c) => c.id === p.cat)?.label || ''
  const thumbUrls = [p.imageUrl, ...(p.imageUrls || [])].slice(0, 3)

  return (
    <div>
      <div className="detail-hero">
        <button className="detail-back" onClick={onBack}><Icons.back /></button>
        <ProdImg url={thumbUrls[dot] || p.imageUrl} alt={p.name} />
        <div className="detail-dots">
          {[0, 1, 2].map((i) => <i key={i} className={i === dot ? 'on' : ''} />)}
        </div>
      </div>
      <div className="thumbs">
        {[0, 1, 2].map((i) => (
          <ProdImg
            key={i}
            url={thumbUrls[i] || null}
            onClick={() => setDot(i)}
            style={{ cursor: 'pointer' }}
          />
        ))}
      </div>

      <div className="detail-body">
        <div className="cat">{catLabel}</div>
        <h1>{p.name}</h1>
        <div className="pr">
          <span className="price">{fmt(p.price)}</span>
          {p.was && <span className="was">{fmt(p.was)}</span>}
          {off > 0 && <span className="off">-{off}%</span>}
        </div>
        <p className="desc">{p.desc}</p>

        <div className="field-label">
          <span>Elegí el talle</span>
          <span className="help">Ver guía de talles</span>
        </div>
        <div className="talle-row">
          {p.talles.map((t) => {
            const isOut = p.out.includes(t)
            return (
              <button
                key={t}
                disabled={isOut}
                className={'talle' + (talle === t ? ' is-on' : '') + (isOut ? ' out' : '')}
                onClick={() => !isOut && setTalle(t)}
              >{t}</button>
            )
          })}
        </div>

        <div className="field-label"><span>Cantidad</span></div>
        <div className="qty">
          <button onClick={() => setQty((q) => Math.max(1, q - 1))}><Icons.minus size={18} /></button>
          <span>{qty}</span>
          <button onClick={() => setQty((q) => q + 1)}><Icons.plus size={18} /></button>
        </div>
      </div>

      <div className="assure-row">
        <div className="assure"><div className="ic">🚚</div><div className="t">Envíos</div><div className="s">A coordinar</div></div>
        <div className="assure"><div className="ic">💬</div><div className="t">Consultá</div><div className="s">Por WhatsApp</div></div>
        <div className="assure"><div className="ic">💛</div><div className="t">Calidad</div><div className="s">Elegida con amor</div></div>
      </div>

      <div className="detail-spacer" />
      <div className="detail-bar">
        <button className="btn outline" onClick={() => onAdd(p, talle, qty)}>
          <Icons.bag size={19} /> Agregar
        </button>
        <button className="btn wa" onClick={() => { onAdd(p, talle, qty); goCart() }}>
          <Icons.wa size={19} /> Hacer mi pedido
        </button>
      </div>
    </div>
  )
}

export function UstedesScreen({ data }) {
  return (
    <div>
      <div className="page-hero">
        <div className="eyebrow">Comunidad Sophi</div>
        <h1>Ustedes 💛</h1>
        <p>Las fotos más lindas son las de ustedes con sus compras. ¡Gracias por elegirnos y ser parte de esta familia!</p>
      </div>
      <div className="ust-grid">
        {data.ustedes.map((u, i) => (
          <div className="ucard" key={u.id}>
            <ProdImg
              url={u.imageUrl}
              alt={u.nm}
              style={{ height: (i % 3 === 0 ? 210 : i % 3 === 1 ? 160 : 190) + 'px' }}
            />
            <div className="cap">
              <div className="nm">{u.nm} <span style={{ color: 'var(--yellow)' }}>★★★★★</span></div>
              <div className="q">{u.q}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="pad" style={{ paddingBottom: 24 }}>
        <div className="promo-strip">
          <span className="ic">📸</span>
          <div>
            <div className="t">¿Nos etiquetás?</div>
            <div className="s">Subí tu foto y mencioná @sophi.kidds para salir acá.</div>
          </div>
        </div>
      </div>
    </div>
  )
}
