"use client"

import { FeedbackButton } from "./FeedbackButton"
import type { FeedbackEntityType } from "@/lib/feedback/types"

type Props = {
  entityType: FeedbackEntityType
  entitySlug: string
  entityLabel: string
  /**
   * Optional context shown alongside the entity name in reports (e.g. an
   * institution category or a county's state).
   */
  entityContext?: string | null
  /**
   * Dotted field path that identifies the card section, e.g. "fees" or
   * "courthouse". Used so reports aggregate per section in the sheet.
   */
  fieldPath: string
  /** Human-readable section name shown in the popover. */
  fieldLabel: string
  children: React.ReactNode
}

/**
 * Wraps a probate research card and adds a hover-revealed flag button in the
 * top-right corner. If the wrapped card renders nothing (e.g. returns null),
 * no wrapper chrome is rendered either — but because we can't detect that at
 * runtime without fragile tricks, callers should only wrap cards they know
 * will render.
 */
export function FeedbackCardWrapper({
  entityType,
  entitySlug,
  entityLabel,
  entityContext = null,
  fieldPath,
  fieldLabel,
  children,
}: Props) {
  return (
    <div className="group relative">
      {children}
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
        <FeedbackButton
          entityType={entityType}
          entitySlug={entitySlug}
          entityLabel={entityLabel}
          entityContext={entityContext}
          fieldPath={fieldPath}
          fieldLabel={fieldLabel}
          variant="card"
        />
      </div>
    </div>
  )
}
