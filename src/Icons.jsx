import React from 'react'

const Ico = ({ d, size, fill, ...p }) => (
  <svg viewBox="0 0 24 24" width={size||22} height={size||22} fill={fill||"none"}
       stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
    {d}
  </svg>
)

export const Icons = {
  home:    (p) => <Ico {...p} d={<><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/><path d="M9.5 21v-6h5v6"/></>} />,
  shop:    (p) => <Ico {...p} d={<><path d="M4 8h16l-1 12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1L4 8Z"/><path d="M8.5 8a3.5 3.5 0 0 1 7 0"/></>} />,
  heart:   (p) => <Ico {...p} d={<path d="M12 20s-7-4.4-9.2-8.4C1.3 8.7 2.7 5.5 6 5.5c2 0 3.2 1.3 4 2.4.8-1.1 2-2.4 4-2.4 3.3 0 4.7 3.2 3.2 6.1C19 15.6 12 20 12 20Z"/>} />,
  bag:     (p) => <Ico {...p} d={<><path d="M6 8h12l-.8 11.2a1 1 0 0 1-1 .8H7.8a1 1 0 0 1-1-.8L6 8Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></>} />,
  users:   (p) => <Ico {...p} d={<><circle cx="9" cy="8" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><path d="M16 6.2A3 3 0 0 1 18 11"/><path d="M17.5 14.2A5.5 5.5 0 0 1 20.5 19"/></>} />,
  search:  (p) => <Ico {...p} d={<><circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/></>} />,
  back:    (p) => <Ico {...p} d={<path d="M15 5l-7 7 7 7"/>} />,
  plus:    (p) => <Ico {...p} d={<><path d="M12 5v14"/><path d="M5 12h14"/></>} />,
  minus:   (p) => <Ico {...p} d={<path d="M5 12h14"/>} />,
  wa: (p) => (
    <svg viewBox="0 0 24 24" width={p.size||22} height={p.size||22} fill="currentColor">
      <path d="M12 2a10 10 0 0 0-8.6 15l-1.3 4.7 4.8-1.3A10 10 0 1 0 12 2Zm5.7 14.2c-.2.7-1.4 1.3-1.9 1.3-.5.1-1.1.1-1.8-.1-.4-.1-1-.3-1.6-.6-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.8 0-1.3.7-2 .9-2.2.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .6l-.4.5c-.2.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.2.1.4.1.5-.1l.7-.8c.2-.2.4-.2.6-.1l1.8.9c.2.1.4.2.5.3.1.2.1.7-.1 1.3Z"/>
    </svg>
  ),
  truck:   (p) => <Ico {...p} d={<><path d="M3 6h11v9H3z"/><path d="M14 9h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/></>} />,
  pin:     (p) => <Ico {...p} d={<><path d="M12 21s7-5.5 7-11a7 7 0 0 0-14 0c0 5.5 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/></>} />,
  clock:   (p) => <Ico {...p} d={<><circle cx="12" cy="12" r="8.5"/><path d="M12 8v4.2l2.6 1.6"/></>} />,
  star:    (p) => <Ico {...p} fill="currentColor" d={<path d="M12 4l2.3 4.7 5.2.8-3.8 3.7.9 5.1L12 16.9 7.4 18l.9-5.1L4.5 9.5l5.2-.8L12 4Z"/>} />,
  edit:    (p) => <Ico {...p} d={<><path d="M4 20h4l10-10-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/></>} />,
  trash:   (p) => <Ico {...p} d={<><path d="M4 7h16"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/><path d="M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13"/></>} />,
  tag:     (p) => <Ico {...p} d={<><path d="M3 12 12 3h6a3 3 0 0 1 3 3v6l-9 9-9-9Z"/><circle cx="16.5" cy="7.5" r="1.3" fill="currentColor"/></>} />,
  image:   (p) => <Ico {...p} d={<><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m4 17 5-5 4 4 2-2 5 5"/></>} />,
  shield:  (p) => <Ico {...p} d={<><path d="M12 3 5 6v5c0 4.2 3 7.4 7 9 4-1.6 7-4.8 7-9V6l-7-3Z"/><path d="m9.5 12 1.8 1.8 3.2-3.6"/></>} />,
  sparkle: (p) => <Ico {...p} d={<path d="M12 4l1.4 4.2L17.6 9.6 13.4 11l-1.4 4.2L10.6 11 6.4 9.6l4.2-1.4L12 4Z"/>} />,
  chat:    (p) => <Ico {...p} d={<><path d="M4 5h16v11H9l-4 3v-3H4z"/></>} />,
  check:   (p) => <Ico {...p} d={<path d="m5 12 4.5 4.5L19 7"/>} />,
  lock:    (p) => <Ico {...p} d={<><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></>} />,
  list:    (p) => <Ico {...p} d={<><path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/></>} />,
  cam:     (p) => <Ico {...p} d={<><path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="3.2"/></>} />,
  gear:    (p) => <Ico {...p} d={<><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></>} />,
}

export const fmt = (n) => '$' + (n || 0).toLocaleString('es-AR')

export function ProdImg({ url, alt = '', className = '', style = {} }) {
  if (url) {
    return (
      <img
        src={url}
        alt={alt}
        className={`prod-img${className ? ' ' + className : ''}`}
        style={{ objectFit: 'cover', display: 'block', ...style }}
      />
    )
  }
  return (
    <div className={`prod-img-ph${className ? ' ' + className : ''}`} style={style}>
      <span>📷</span>
    </div>
  )
}
