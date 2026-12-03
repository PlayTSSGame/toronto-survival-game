import { useEffect, useState } from 'react'
import { track } from '../analytics'
import { daysSurvived } from '../engine/highscore'
import { computeRank, copyText, outcomeTitle, survivalText } from '../engine/rank'
import type { GameState } from '../types'
import { downloadPng, makeResultPng } from './shareImage'

const FILE = 'toronto-survival-card.png'
/** If the card is still not drawn after this long, let the player share the text rather than stay stuck. */
const GIVE_UP_MS = 8000

/**
 * Share opens the system share sheet (TikTok, Instagram, WhatsApp, Messages...) with the card, text and link.
 * The card can also be downloaded and the text copied, for desktops and apps that keep only one of the two.
 */
export function ShareCard({ state, className }: { state: GameState; className: string }) {
  const [blob, setBlob] = useState<Blob | null>(null)
  const [ready, setReady] = useState(false)
  const [msg, setMsg] = useState('')
  const url = window.location.origin + window.location.pathname
  const text = survivalText(state, className, url)

  // Drawn ahead of the tap: some browsers refuse to open the share sheet if the tap has to wait for the image.
  useEffect(() => {
    let live = true
    const giveUp = window.setTimeout(() => setReady(true), GIVE_UP_MS)
    makeResultPng(state, computeRank(state), outcomeTitle(state), url, { className, days: daysSurvived(state) })
      .then((b) => { if (live) { setBlob(b); setReady(true) } })
      .catch(() => { if (live) setReady(true) }) // text sharing still works
    return () => { live = false; window.clearTimeout(giveUp) }
  }, [state, className, url])

  const share = async () => {
    track('share')
    setMsg('')
    const file = blob ? new File([blob], FILE, { type: 'image/png' }) : null
    try {
      // The share sheet only exists on https (and localhost). Phones that can't attach files still get it, with the text.
      if (navigator.share) {
        await navigator.share(file && navigator.canShare?.({ files: [file] }) ? { files: [file], text } : { text })
        return
      }
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return // player closed the sheet
    }
    setMsg('Sharing is not available here. Download the card and copy the text below.')
  }

  const copy = async () => {
    setMsg((await copyText(text)) === 'copied' ? 'Text copied.' : 'Could not copy. Select the text and copy it.')
  }

  return (
    <>
      <button className="key key-sky wide" onClick={share} disabled={!ready} aria-busy={!ready}>{ready ? 'Share my survival card' : 'Preparing your card…'}</button>
      <button className="key key-mint wide" onClick={() => { if (blob) downloadPng(blob, FILE) }} disabled={!blob}>Download card</button>
      <div className="share-text">
        <p>{text}</p>
        <button type="button" onClick={copy} aria-label="Copy text" title="Copy text">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" aria-hidden="true">
            <rect x="9" y="9" width="11" height="12" rx="2.5" />
            <path d="M15 5.5V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h1" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      {msg && <p className="toast" role="status">{msg}</p>}
    </>
  )
}
