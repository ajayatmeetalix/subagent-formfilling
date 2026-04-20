"use client"

import { UserRound } from "lucide-react"
import { useFeedback } from "./FeedbackProvider"

/**
 * Small chip shown in the filters bar that surfaces the current operator's
 * name. Clicking it opens the name dialog so ops can correct the attribution
 * without needing to submit a report first.
 */
export function OperatorBadge() {
  const { operatorName, isReady, openNameDialog } = useFeedback()

  if (!isReady) return null

  return (
    <button
      type="button"
      onClick={openNameDialog}
      className="inline-flex items-center gap-1.5 h-7 px-2 rounded-md text-xs text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
      title="Change submitter name"
    >
      <UserRound size={12} />
      <span className="truncate max-w-[9rem]">
        {operatorName ?? "Set your name"}
      </span>
    </button>
  )
}
