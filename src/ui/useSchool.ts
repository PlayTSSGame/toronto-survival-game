import { useState } from 'react'
import { isSchool, type SchoolId } from '../schools'

const KEY = 'tss.school'

function saved(): SchoolId | null {
  try {
    const v = localStorage.getItem(KEY)
    return isSchool(v) ? v : null
  } catch {
    return null
  }
}

/** The chosen school, remembered on this device. */
export function useSchool(): [SchoolId | null, (id: SchoolId) => void] {
  const [school, setSchool] = useState(saved)
  const pick = (id: SchoolId) => {
    setSchool(id)
    try { localStorage.setItem(KEY, id) } catch { /* private mode */ }
  }
  return [school, pick]
}
