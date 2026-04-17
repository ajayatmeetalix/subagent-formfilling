"use client"

import { formatProse } from "@/lib/jurisdictionUtils"
import { AlertCircle } from "lucide-react"

type Props = {
  overview: string
}

// Keywords that indicate a disclaimer or advisory paragraph
const DISCLAIMER_PATTERNS = [
  /not legal advice/i,
  /not a substitute/i,
  /consult.*attorney/i,
  /laws.*may change/i,
  /verify.*with.*court/i,
  /informational.*only/i,
  /informational overview/i,
]

// Keywords that indicate key facts worth highlighting
const KEY_FACT_PATTERNS = [
  /small estate/i,
  /affidavit procedure/i,
  /\$[\d,]+/,
  /threshold/i,
]

function isDisclaimer(text: string): boolean {
  return DISCLAIMER_PATTERNS.some(pattern => pattern.test(text))
}

function isKeyFact(text: string): boolean {
  return KEY_FACT_PATTERNS.some(pattern => pattern.test(text))
}

export function OverviewCard({ overview }: Props) {
  const paragraphs = formatProse(overview)
  if (paragraphs.length === 0) return null

  // Separate disclaimers from main content
  const mainContent = paragraphs.filter(p => !isDisclaimer(p))
  const disclaimers = paragraphs.filter(p => isDisclaimer(p))

  return (
    <div className="border border-border rounded-lg p-5 bg-card">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-4">
        Overview
      </p>
      
      {/* Main content with visual hierarchy */}
      <div className="flex flex-col gap-4">
        {mainContent.map((p, i) => {
          const highlighted = isKeyFact(p)
          
          return (
            <div 
              key={i} 
              className={
                highlighted 
                  ? "bg-accent/10 border-l-2 border-accent pl-4 py-2 -ml-1 rounded-r" 
                  : ""
              }
            >
              <p className={`text-sm leading-relaxed ${highlighted ? "text-foreground" : "text-foreground/85"}`}>
                {p}
              </p>
            </div>
          )
        })}
      </div>

      {/* Disclaimers in a separate callout section */}
      {disclaimers.length > 0 && (
        <div className="mt-5 pt-4 border-t border-border">
          <div className="flex items-start gap-2 bg-muted/50 rounded-lg p-3">
            <AlertCircle size={16} className="text-muted-foreground mt-0.5 shrink-0" />
            <div className="flex flex-col gap-2">
              {disclaimers.map((d, i) => (
                <p key={i} className="text-xs text-muted-foreground leading-relaxed">
                  {d}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
