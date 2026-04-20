"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import { OperatorNameDialog } from "./OperatorNameDialog"

const STORAGE_KEY = "saul-manac:operator-name"

type FeedbackContextValue = {
  /** The current operator's display name, or null if not set. */
  operatorName: string | null
  /** True once we've read localStorage on the client. */
  isReady: boolean
  /** Set (or clear) the operator name. */
  setOperatorName: (name: string | null) => void
  /**
   * Ensure an operator name is known. If one is set, resolves immediately.
   * Otherwise opens the name dialog and resolves with the entered name, or
   * null if the user cancels.
   */
  ensureOperatorName: () => Promise<string | null>
  /** Open the name dialog so the user can edit their name. */
  openNameDialog: () => void
}

const FeedbackContext = createContext<FeedbackContextValue | null>(null)

export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const [operatorName, setOperatorNameState] = useState<string | null>(null)
  const [isReady, setIsReady] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const pendingResolversRef = useRef<Array<(value: string | null) => void>>([])

  // Hydrate from localStorage on mount.
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY)
      if (stored && stored.trim().length > 0) {
        setOperatorNameState(stored.trim())
      }
    } catch {
      // Ignore storage errors (private browsing, etc.).
    }
    setIsReady(true)
  }, [])

  const setOperatorName = useCallback((name: string | null) => {
    const trimmed = name?.trim() ?? ""
    if (trimmed.length > 0) {
      setOperatorNameState(trimmed)
      try {
        window.localStorage.setItem(STORAGE_KEY, trimmed)
      } catch {
        // Ignore.
      }
    } else {
      setOperatorNameState(null)
      try {
        window.localStorage.removeItem(STORAGE_KEY)
      } catch {
        // Ignore.
      }
    }
  }, [])

  const ensureOperatorName = useCallback((): Promise<string | null> => {
    if (operatorName) return Promise.resolve(operatorName)
    return new Promise((resolve) => {
      pendingResolversRef.current.push(resolve)
      setDialogOpen(true)
    })
  }, [operatorName])

  const openNameDialog = useCallback(() => {
    setDialogOpen(true)
  }, [])

  const handleDialogSubmit = useCallback(
    (name: string) => {
      setOperatorName(name)
      setDialogOpen(false)
      const resolvers = pendingResolversRef.current
      pendingResolversRef.current = []
      for (const resolve of resolvers) resolve(name)
    },
    [setOperatorName],
  )

  const handleDialogCancel = useCallback(() => {
    setDialogOpen(false)
    const resolvers = pendingResolversRef.current
    pendingResolversRef.current = []
    for (const resolve of resolvers) resolve(null)
  }, [])

  const value = useMemo<FeedbackContextValue>(
    () => ({
      operatorName,
      isReady,
      setOperatorName,
      ensureOperatorName,
      openNameDialog,
    }),
    [operatorName, isReady, setOperatorName, ensureOperatorName, openNameDialog],
  )

  return (
    <FeedbackContext.Provider value={value}>
      {children}
      <OperatorNameDialog
        open={dialogOpen}
        initialValue={operatorName ?? ""}
        onSubmit={handleDialogSubmit}
        onCancel={handleDialogCancel}
      />
    </FeedbackContext.Provider>
  )
}

export function useFeedback() {
  const ctx = useContext(FeedbackContext)
  if (!ctx) {
    throw new Error("useFeedback must be used inside <FeedbackProvider>")
  }
  return ctx
}
