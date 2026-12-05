import type { FixedTarget, SkyCatalog } from '../domain/night-highlights'
import { meteorCoverage, meteorShowers } from './meteor-showers'

export const SKY_CATALOG_REVIEWED = '2026-12-04'
export const VAONIS_PLANNING_URL = 'https://vaonis.com/blogs/travel-journal/a-comprehensive-guide-to-using-plan-my-night'
export const VAONIS_DECEMBER_2026_URL = 'https://vaonis.com/blogs/travel-journal/december-2026-smart-telescope-observing-guide'
export const HEASARC_MESSIER_URL = 'https://heasarc.gsfc.nasa.gov/W3Browse/all/messier.html'

const nasaObject = (number: number) => ({ label: 'NASA Object Guide', url: `https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-${number}/` })

/** J2000 coordinates and approximate angular sizes from the NASA HEASARC Messier table.
 * Retrieved through its official TAP endpoint on 2026-12-04; RA converted from degrees to hours.
 * These are curated imaging candidates, not an exhaustive catalogue or a telescope connection.
 * Vespera II native field is 150 x 84 arcminutes; larger fields need its mosaic capability.
 */
export const deepSkyTargets: FixedTarget[] = [
  { id: 'm31', name: 'Andromeda Galaxy (M31)', kind: 'galaxy', raHours: .711655, decDegrees: 41.266601, angularSizeArcmin: [178, 63],
    description: 'A neighboring spiral galaxy with a bright central core.',
    equipmentNote: 'Vespera II: use Mosaic Mode to include the full galaxy.', sources: [nasaObject(31)] },
  { id: 'm33', name: 'Triangulum Galaxy (M33)', kind: 'galaxy', raHours: 1.564988, decDegrees: 30.649939, angularSizeArcmin: [62, 39],
    description: 'A face-on spiral with faint arms that reward longer image stacking.',
    equipmentNote: 'Vespera II: a dark sky helps reveal its faint outer arms.', sources: [nasaObject(33)] },
  { id: 'm42', name: 'Orion Nebula (M42)', kind: 'nebula', raHours: 5.589990, decDegrees: -5.450007, angularSizeArcmin: [66, 60],
    description: 'A bright stellar nursery in Orion, full of glowing gas and young stars.',
    equipmentNote: 'Vespera II: a bright, wide-field imaging target.', sources: [nasaObject(42)] },
  { id: 'm45', name: 'Pleiades (M45)', kind: 'cluster', raHours: 3.783321, decDegrees: 24.116630, angularSizeArcmin: [110, 110],
    description: 'A bright star cluster with faint blue reflection nebulosity.',
    equipmentNote: 'Vespera II: Mosaic Mode gives the whole cluster room to shine.', sources: [nasaObject(45)] },
  { id: 'm81', name: "Bode's Galaxy (M81)", kind: 'galaxy', raHours: 9.926650, decDegrees: 69.066724, angularSizeArcmin: [26, 14],
    description: 'A spiral galaxy with a bright nucleus and sweeping arms.',
    equipmentNote: 'Vespera II: also look for neighboring M82 in Singularity.', sources: [nasaObject(81)] },
  { id: 'm82', name: 'Cigar Galaxy (M82)', kind: 'galaxy', raHours: 9.929983, decDegrees: 69.683390, angularSizeArcmin: [11, 5],
    description: 'An elongated galaxy undergoing intense star formation.',
    equipmentNote: 'Vespera II: also look for neighboring M81 in Singularity.', sources: [nasaObject(82)] },
  { id: 'm51', name: 'Whirlpool Galaxy (M51)', kind: 'galaxy', raHours: 13.498325, decDegrees: 47.200061, angularSizeArcmin: [11, 8],
    description: 'A spiral galaxy interacting with a smaller companion.',
    equipmentNote: 'Vespera II: longer image stacking helps reveal the spiral arms.', sources: [nasaObject(51)] },
  { id: 'm13', name: 'Hercules Cluster (M13)', kind: 'cluster', raHours: 16.694993, decDegrees: 36.466689, angularSizeArcmin: [17, 17],
    description: 'A dense globe of stars in Hercules.',
    equipmentNote: 'Vespera II: search M13 in the Singularity catalog.', sources: [nasaObject(13)] },
  { id: 'm8', name: 'Lagoon Nebula (M8)', kind: 'nebula', raHours: 18.063321, decDegrees: -24.383334, angularSizeArcmin: [90, 40],
    description: 'A broad cloud of glowing gas where new stars are forming.',
    equipmentNote: 'Vespera II: check the southern horizon for trees or buildings.', sources: [nasaObject(8)] },
  { id: 'm20', name: 'Trifid Nebula (M20)', kind: 'nebula', raHours: 18.043321, decDegrees: -23.033334, angularSizeArcmin: [29, 27],
    description: 'Dark dust lanes divide a colorful cloud of gas and reflected starlight.',
    equipmentNote: 'Vespera II: check the southern horizon for trees or buildings.', sources: [nasaObject(20)] },
  { id: 'm27', name: 'Dumbbell Nebula (M27)', kind: 'nebula', raHours: 19.993324, decDegrees: 22.716633, angularSizeArcmin: [8, 4],
    description: 'The glowing gas shed by a dying star forms two bright lobes.',
    equipmentNote: 'Vespera II: a compact nebula within a much wider star field.', sources: [nasaObject(27)] },
  { id: 'm57', name: 'Ring Nebula (M57)', kind: 'nebula', raHours: 18.893326, decDegrees: 33.033318, angularSizeArcmin: [1, 1],
    description: 'A small ring of gas surrounding the remnant of a star.',
    equipmentNote: 'Vespera II: this tiny target appears small in its wide field.', sources: [nasaObject(57)] },
]

export const skyCatalog: SkyCatalog = {
  version: SKY_CATALOG_REVIEWED,
  meteorCoverage,
  meteors: meteorShowers,
  deepSky: deepSkyTargets,
}
