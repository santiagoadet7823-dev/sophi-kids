import React from 'react'
import { Icons, fmt, ProdImg } from './Icons'

export function CartScreen({ data, cart, setQty, removeItem, notes, setNotes, goCatalog }) {
  const total = cart.reduce((s, it) => s + it.price * it.qty, 0)

  function buildMessage() {
    let msg = '🛍️ *Nuevo pedido - Sophi Kidds*\n\n📦 *Detalle del pedido:*\n'
    cart.forEach((it) => {
      const unit = fmt(it.price) + (it.qty > 1 ? ' c/u' : '')
      msg += `- ${it.name} — Talle ${it.talle} — x${it.qty} — ${unit}\n`
    })
    msg += `\n💰 *Total estimado: ${fmt(total)}*\n`
    if (notes && notes.trim()) msg += `\n📋 *Notas:* "${notes.trim()}"\n`
    msg += '\n---\nPedido generado desde la app de Sophi Kidds 🐻'
    return msg
  }

  function sendWhatsApp() {
    const phone = (data.store.whatsapp || '').replace(/[^0-9]/g, '')
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(buildMessage())}`
    window.open(url, '_blank')
  }

  if (cart.length === 0) {
    return (
      <div>
        <div className="cart-head"><h1>Tu carrito</h1></div>
        <div className="empty">
          <div className="em">🛒</div>
          <h3>Todavía está vacío</h3>
          <p>Sumá las prendas que te gusten y armá tu pedido. Después lo enviás por WhatsApp en un toque.</p>
          <button className="btn" onClick={goCatalog}><Icons.shop size={18} /> Ir a la tienda</button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="cart-head">
        <h1>Tu carrito</h1>
        <p>Revisá tu pedido. Al finalizar se abre WhatsApp con todo listo para enviar 💬</p>
      </div>

      {cart.map((it) => (
        <div className="citem" key={it.key}>
          <ProdImg url={it.imageUrl} alt={it.name} />
          <div className="ci-info">
            <div className="nm">{it.name}</div>
            <div className="meta">Talle {it.talle}</div>
            <div className="price">{fmt(it.price)}</div>
          </div>
          <div className="ci-side">
            <button className="rm" onClick={() => removeItem(it.key)}>Quitar</button>
            <div className="mini-qty">
              <button onClick={() => setQty(it.key, it.qty - 1)}><Icons.minus size={15} /></button>
              <span>{it.qty}</span>
              <button onClick={() => setQty(it.key, it.qty + 1)}><Icons.plus size={15} /></button>
            </div>
          </div>
        </div>
      ))}

      <div className="field-label pad" style={{ margin: '8px 0 8px' }}>
        <span>Dejanos una nota (opcional)</span>
      </div>
      <div className="notes-box">
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Ej: ¿Tienen el vestido en talle 8 también? ¿Hacen envío a Córdoba?"
        />
      </div>

      <div className="summary">
        <div className="row">
          <span>Productos ({cart.reduce((s, i) => s + i.qty, 0)})</span>
          <span>{fmt(total)}</span>
        </div>
        <div className="row"><span>Envío</span><span>A coordinar</span></div>
        <div className="row total"><span>Total estimado</span><span>{fmt(total)}</span></div>
        <div className="note">El total es estimado. El envío y el pago se coordinan por WhatsApp con Marisol 💛</div>
      </div>

      <div className="wa-preview">
        <div className="wp-head"><Icons.wa size={16} /> Así le va a llegar tu pedido</div>
        <pre>{buildMessage()}</pre>
      </div>

      <div className="cart-spacer" />
      <div className="detail-bar">
        <button className="btn wa lg block" onClick={sendWhatsApp} style={{ whiteSpace: 'nowrap' }}>
          <Icons.wa size={22} /> Hacer mi pedido
        </button>
      </div>
    </div>
  )
}
