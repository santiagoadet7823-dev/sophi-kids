import React, { useState, useEffect } from 'react'
import { Icons } from './Icons'

// ¿La app ya está instalada / corriendo como PWA?
function isStandalone() {
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  )
}
function isIOS() {
  return /iphone|ipad|ipod/i.test(window.navigator.userAgent) && !window.MSStream
}

/**
 * Botón "Instalar app" visible dentro de la app.
 * - Android/Chrome/Edge/desktop: usa el evento beforeinstallprompt.
 * - iOS Safari: no soporta el evento → muestra instrucciones "Compartir → Agregar a inicio".
 * - Si ya está instalada (standalone) o el usuario la cerró en esta sesión, no se muestra.
 */
export function InstallButton({ appName = 'la app' }) {
  const [deferred, setDeferred] = useState(null)
  const [installed, setInstalled] = useState(false)
  const [iosHelp, setIosHelp] = useState(false)
  const [dismissed, setDismissed] = useState(
    () => sessionStorage.getItem('sk-install-dismissed') === '1'
  )

  useEffect(() => {
    const onPrompt = (e) => { e.preventDefault(); setDeferred(e) }
    const onInstalled = () => { setInstalled(true); setDeferred(null) }
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  if (installed || isStandalone() || dismissed) return null

  const ios = isIOS()
  // Sin evento de instalación y no es iOS → el navegador no permite instalar acá.
  if (!deferred && !ios) return null

  const close = () => { setDismissed(true); sessionStorage.setItem('sk-install-dismissed', '1') }

  async function install() {
    if (!deferred) return
    deferred.prompt()
    try { await deferred.userChoice } catch {}
    setDeferred(null)
  }

  return (
    <div className="install-banner">
      <button className="install-x" onClick={close} aria-label="Cerrar">✕</button>
      <div className="install-ic">📲</div>
      <div className="install-tx">
        <div className="install-t">Instalá {appName} en tu celular</div>
        <div className="install-s">
          {ios ? 'Acceso directo, como una app más.' : 'Abrila desde tu pantalla de inicio, sin buscador.'}
        </div>
      </div>
      {ios ? (
        <button className="install-btn" onClick={() => setIosHelp((v) => !v)}>Cómo</button>
      ) : (
        <button className="install-btn" onClick={install}>Instalar</button>
      )}

      {ios && iosHelp && (
        <div className="install-ios">
          <p>1. Tocá el botón <b>Compartir</b> <span aria-hidden>⬆️</span> abajo en Safari.</p>
          <p>2. Elegí <b>“Agregar a inicio”</b> <span aria-hidden>➕</span>.</p>
          <p>3. Confirmá con <b>Agregar</b>. ¡Listo! 🎉</p>
        </div>
      )}
    </div>
  )
}
