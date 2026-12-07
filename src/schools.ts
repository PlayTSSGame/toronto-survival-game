/** The campus battle. Shared by the game and the stats server, so the ids can't drift apart. */
export const SCHOOLS = [
  { id: 'uoft', name: 'U of T' },
  { id: 'yorku', name: 'YorkU' },
  { id: 'tmu', name: 'TMU' },
  { id: 'seneca', name: 'Seneca' },
  { id: 'sheridan', name: 'Sheridan' },
  { id: 'other', name: 'Other / GTA Resident' },
] as const

export type SchoolId = (typeof SCHOOLS)[number]['id']

export const isSchool = (v: unknown): v is SchoolId => SCHOOLS.some((s) => s.id === v)

export interface Standing {
  id: SchoolId
  name: string
  /** Runs started. */
  runs: number
  finished: number
  survived: number
  /** survived / finished as a whole percentage; null until a run has finished. */
  rate: number | null
}
