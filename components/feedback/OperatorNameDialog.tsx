"use client"

import * as Dialog from "@radix-ui/react-dialog"
import { useEffect, useState } from "react"

type Props = {
  open: boolean
  initialValue: string
  onSubmit: (name: string) => void
  onCancel: () => void
}

export function OperatorNameDialog({
  open,
  initialValue,
  onSubmit,
  onCancel,
}: Props) {
  const [value, setValue] = useState(initialValue)

  useEffect(() => {
    if (open) setValue(initialValue)
  }, [open, initialValue])

  const trimmed = value.trim()
  const canSubmit = trimmed.length > 0

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) onCancel()
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-foreground/40 backdrop-blur-sm z-50 animate-fadeIn" />
        <Dialog.Content
          className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border border-border bg-card p-6 shadow-lg"
          onEscapeKeyDown={onCancel}
        >
          <Dialog.Title className="text-base font-semibold text-foreground">
            Who should we credit this feedback to?
          </Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">
            We&apos;ll save this on your browser so you don&apos;t have to
            re-enter it. You can change it anytime.
          </Dialog.Description>

          <form
            className="mt-4 flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault()
              if (canSubmit) onSubmit(trimmed)
            }}
          >
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                Your name
              </span>
              <input
                type="text"
                autoFocus
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="e.g. Jane Doe"
                className="h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
              />
            </label>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onCancel}
                className="h-9 rounded-md px-3 text-sm text-muted-foreground hover:text-foreground"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!canSubmit}
                className="h-9 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Save
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
