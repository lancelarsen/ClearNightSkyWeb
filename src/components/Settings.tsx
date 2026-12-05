import { useEffect, useId, useRef, type ReactNode } from 'react'
import { Clock3, Code2, Download, Info, Settings as SettingsIcon, Telescope, X } from 'lucide-react'
import type { Forecast, Location } from '../domain/types'
import './Settings.css'

interface SettingsProps {
  open: boolean
  onClose: () => void
  forecast: Forecast | null
  location: Location | null
  version: string | null
  installAction: ReactNode
}

function zoneText(zone: string, instant: number) {
  const offset = new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'longOffset' })
    .formatToParts(instant).find(part => part.type === 'timeZoneName')?.value ?? ''
  return `${zone.replaceAll('_', ' ')} (${offset.replace('GMT', 'UTC')})`
}

export function Settings({ open, onClose, forecast, location, version, installAction }: SettingsProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const headingId = useId()
  const now = Date.now()
  const deviceZone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const observingLocation = forecast?.location ?? location
  const zone = observingLocation?.timeZone ?? deviceZone
  const timestamp = (instant: number) => new Intl.DateTimeFormat('en-US', {
    timeZone: zone, month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
  }).format(instant)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return <dialog ref={dialogRef} id="settings-dialog" className="settings-dialog" aria-labelledby={headingId}
    onCancel={event => { event.preventDefault(); onClose() }} onClose={() => { if (open) onClose() }}>
    <header className="settings-header">
      <h2 id={headingId}><SettingsIcon size={22} aria-hidden="true" /> Settings</h2>
      <button type="button" className="settings-close" onClick={onClose} aria-label="Close Settings" autoFocus><X size={20} aria-hidden="true" /><span>Close</span></button>
    </header>
    <div className="settings-content">
      {installAction && <section className="settings-card settings-install"><h3><Download size={19} aria-hidden="true" />Quick Access</h3>{installAction}</section>}
      <section className="settings-card"><h3><Clock3 size={19} aria-hidden="true" />Time Zone</h3>
        <dl><div><dt>Observing Location</dt><dd>{observingLocation?.name ?? 'No Location Selected'}</dd></div>
          <div><dt>Observing Time Zone</dt><dd>{observingLocation ? zoneText(zone, now) : 'Select a Location to See Its Time Zone'}</dd></div>
          <div><dt>Device Time Zone</dt><dd>{zoneText(deviceZone, now)}</dd></div></dl>
        <p>Forecast times follow your observing location. The UTC offsets shown here reflect the current date.</p>
      </section>
      <section className="settings-card"><h3><Info size={19} aria-hidden="true" />Forecast Sources</h3>
        <ul className="settings-links"><li><a href="https://www.weather.gov/" target="_blank" rel="noreferrer">National Weather Service</a><span>Weather Forecast</span></li>
          <li><a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a><span>Location Search</span></li>
          <li><a href="https://www.geonames.org/" target="_blank" rel="noreferrer">GeoNames</a><span>Place Names</span></li></ul>
        {forecast ? <dl><div><dt>Fetched</dt><dd><time dateTime={new Date(forecast.fetchedAt).toISOString()}>{timestamp(forecast.fetchedAt)}</time></dd></div>
          <div><dt>Issued</dt><dd><time dateTime={new Date(forecast.issuedAt).toISOString()}>{timestamp(forecast.issuedAt)}</time></dd></div></dl> : <p>Choose a location to load a forecast and its update times.</p>}
      </section>
      <section className="settings-card"><h3><Code2 size={19} aria-hidden="true" />About Clear Night Sky</h3>
        <p className="settings-signoff"><Telescope size={18} aria-hidden="true" /><span>Your telescope deserves a night out. Let's find a time when the clouds have other plans.</span></p>
        <dl><div><dt>Version</dt><dd>{version ?? 'Development Build'}</dd></div>
          <div><dt>Project</dt><dd><a href="https://github.com/lancelarsen/ClearNightSkyWeb" target="_blank" rel="noreferrer">Source Code</a></dd></div></dl>
      </section>
    </div>
  </dialog>
}
