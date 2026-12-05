// Optional release fallback refresh. Runtime requests also refresh the free sources automatically.
import { writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { OPENNGC_URL, OPENNGC_ADDENDUM_URL, IMO_URL, parseOpenNgc, parseImoCalendar, DAY } from '../server/astronomy-import'

const fetchedAt = Date.now()
async function download(url: string) {
  const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(20_000) })
  if (!response.ok) throw new Error(`Source returned ${response.status}`)
  const body = await response.text()
  if (body.length > 5_000_000) throw new Error('Source too large')
  return body
}
const [main, addendum, html] = await Promise.all([OPENNGC_URL, OPENNGC_ADDENDUM_URL, IMO_URL].map(download))
const targets = [...parseOpenNgc(main), ...parseOpenNgc(addendum)]
if (targets.length < 10_000) throw new Error('Incomplete OpenNGC catalogue')
const imo = parseImoCalendar(html)
const snapshot = {
  fetchedAt,
  openngcVersion: createHash('sha256').update(main).update(addendum).digest('hex'),
  imoVersion: imo.version,
  // Compact fallback data; fields expanded only on server, never imported into client bundle.
  targets: targets.map(target => [target.id, target.name, target.kind, target.raHours, target.decDegrees, target.magnitude,
    target.angularSizeArcmin ?? null, target.equipmentNote]),
  // Publish a short extract for our observing-week presentation, not an IMO dataset mirror.
  meteors: imo.meteors.filter(item => item.active.end > fetchedAt && item.active.start < fetchedAt + 8 * DAY),
}
await writeFile('src/data/automatic-astronomy.json', JSON.stringify(snapshot))
console.log(JSON.stringify({ targets: targets.length, meteors: snapshot.meteors.length, fetchedAt, imoVersion: imo.version, openngcVersion: snapshot.openngcVersion }))
