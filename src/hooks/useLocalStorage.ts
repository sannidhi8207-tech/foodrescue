import { useEffect, useState } from 'react'
import { loadFromStorage, saveToStorage } from '../utils/storage'

// Works like useState, but the value is also saved in localStorage.
// 1. useState starts with the saved value (or the initial one).
// 2. useEffect saves the value again every time it changes.
export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => loadFromStorage<T>(key, initialValue))

  useEffect(() => {
    saveToStorage(key, value)
  }, [key, value])

  return [value, setValue] as const
}
