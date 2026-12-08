import { createContext, useContext, type ReactNode } from 'react'
import { toast } from 'sonner'
import { useStoredState } from '@/utils/storage'

type Selection = { id: number; name: string }
type CompareState = {
  selections: Selection[]
  toggle: (club: Selection) => void
  remove: (id: number) => void
  clear: () => void
}

const CompareContext = createContext<CompareState | null>(null)

function decodeSelections(value: unknown): Selection[] {
  if (!Array.isArray(value)) return []
  const selections = new Map<number, Selection>()
  for (const item of value) {
    if (Number.isInteger(item?.id) && item.id > 0 && typeof item?.name === 'string' && item.name.trim()) {
      selections.set(item.id, { id: item.id, name: item.name })
    }
  }
  return [...selections.values()].slice(0, 3)
}

export function CompareProvider({ children }: { children: ReactNode }) {
  const [selections, setSelections] = useStoredState('clubmatch.compare', [], decodeSelections)
  const remove = (id: number) => setSelections((current) => current.filter((club) => club.id !== id))

  function toggle(club: Selection) {
    if (selections.some(({ id }) => id === club.id)) {
      remove(club.id)
    } else if (selections.length >= 3) {
      toast.warning('Bạn có thể chọn tối đa 3 câu lạc bộ.')
    } else {
      setSelections((current) => current.length >= 3 || current.some(({ id }) => id === club.id)
        ? current
        : [...current, { id: club.id, name: club.name }])
    }
  }

  return (
    <CompareContext.Provider value={{ selections, toggle, remove, clear: () => setSelections([]) }}>
      {children}
    </CompareContext.Provider>
  )
}

export function useCompare() {
  const context = useContext(CompareContext)
  if (!context) throw new Error('CompareProvider is required')
  return context
}
