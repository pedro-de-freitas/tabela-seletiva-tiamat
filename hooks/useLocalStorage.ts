"use client"

import { useEffect, useState } from "react"
import { readStorage, writeStorage } from "@/lib/storage"

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(initialValue)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    const stored = readStorage<T>(key, initialValue)
    setValue(stored)
    setHydrated(true)
  }, [key])

  useEffect(() => {
    if (!hydrated) return
    writeStorage(key, value)
  }, [key, value, hydrated])

  return { value, setValue, hydrated }
}