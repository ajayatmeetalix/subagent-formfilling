"use client"

import { useState, useRef, useEffect, useMemo, useCallback } from "react"
import { Search, X, MapPin, Building2, ArrowRight, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"
import { slugToDisplayName, stateSlugToAbbr } from "@/lib/jurisdictionUtils"
import { getCategoryIcon } from "@/lib/institutionUtils"
import type { JurisdictionState } from "@/types/jurisdiction"
import type { Institution } from "@/types/institution"

export type Suggestion =
  | {
      kind: "state"
      stateSlug: string
      label: string
      sublabel: string
    }
  | {
      kind: "county"
      stateSlug: string
      countySlug: string
      label: string
      sublabel: string
    }
  | {
      kind: "institution"
      institutionSlug: string
      category: string
      label: string
      sublabel: string
    }

type Props = {
  jurisdictionData: JurisdictionState[]
  institutions: Institution[]
  value: string
  onChange: (value: string) => void
  onSelectSuggestion: (s: Suggestion) => void
  onClear?: () => void
  placeholder?: string
  autoFocus?: boolean
  className?: string
  inputClassName?: string
  size?: "sm" | "md" | "lg"
}

const MAX_PER_GROUP = 5

export function SearchCombobox({
  jurisdictionData,
  institutions,
  value,
  onChange,
  onSelectSuggestion,
  onClear,
  placeholder = "Search jurisdictions, counties, or institutions…",
  autoFocus = false,
  className,
  inputClassName,
  size = "md",
}: Props) {
  const [open, setOpen] = useState(false)
  const [highlight, setHighlight] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const query = value.trim().toLowerCase()

  const suggestions = useMemo<Suggestion[]>(() => {
    if (!query) return []
    const results: Suggestion[] = []

    // States
    const stateMatches: Suggestion[] = []
    for (const state of jurisdictionData) {
      const name = slugToDisplayName(state.slug)
      const abbr = stateSlugToAbbr(state.slug) ?? ""
      if (
        name.toLowerCase().includes(query) ||
        abbr.toLowerCase() === query
      ) {
        stateMatches.push({
          kind: "state",
          stateSlug: state.slug,
          label: name,
          sublabel: `${state.counties.length} counties${abbr ? ` · ${abbr}` : ""}`,
        })
      }
    }
    results.push(...stateMatches.slice(0, MAX_PER_GROUP))

    // Counties
    const countyMatches: Suggestion[] = []
    for (const state of jurisdictionData) {
      for (const county of state.counties) {
        const countyName = slugToDisplayName(county.slug)
        if (countyName.toLowerCase().includes(query)) {
          countyMatches.push({
            kind: "county",
            stateSlug: state.slug,
            countySlug: county.slug,
            label: countyName,
            sublabel: slugToDisplayName(state.slug),
          })
        }
        if (countyMatches.length >= MAX_PER_GROUP * 2) break
      }
      if (countyMatches.length >= MAX_PER_GROUP * 2) break
    }
    results.push(...countyMatches.slice(0, MAX_PER_GROUP))

    // Institutions
    const instMatches: Suggestion[] = []
    for (const inst of institutions) {
      if (
        inst.institution_name.toLowerCase().includes(query) ||
        inst.category.toLowerCase().includes(query)
      ) {
        instMatches.push({
          kind: "institution",
          institutionSlug: inst.slug,
          category: inst.category,
          label: inst.institution_name,
          sublabel: inst.category,
        })
      }
    }
    results.push(...instMatches.slice(0, MAX_PER_GROUP))

    return results
  }, [jurisdictionData, institutions, query])

  // Reset highlight when suggestions change
  useEffect(() => {
    setHighlight(0)
  }, [suggestions.length])

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  const pick = useCallback(
    (s: Suggestion) => {
      onSelectSuggestion(s)
      setOpen(false)
      inputRef.current?.blur()
    },
    [onSelectSuggestion]
  )

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open && (e.key === "ArrowDown" || e.key === "Enter")) {
      setOpen(true)
      return
    }
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setHighlight((h) => Math.min(h + 1, Math.max(suggestions.length - 1, 0)))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setHighlight((h) => Math.max(h - 1, 0))
    } else if (e.key === "Enter") {
      if (suggestions[highlight]) {
        e.preventDefault()
        pick(suggestions[highlight])
      }
    } else if (e.key === "Escape") {
      setOpen(false)
      inputRef.current?.blur()
    }
  }

  const handleClear = () => {
    onChange("")
    onClear?.()
    inputRef.current?.focus()
  }

  const showDropdown = open && value.length > 0

  const sizeClasses = {
    sm: "h-9 text-sm",
    md: "h-11 text-sm",
    lg: "h-14 text-base",
  }[size]

  const iconSize = size === "lg" ? 20 : 16
  const paddingLeft = size === "lg" ? "pl-12" : "pl-10"
  const iconPos = size === "lg" ? "left-4" : "left-3"

  const groups = useMemo(() => {
    const s = { states: [] as Suggestion[], counties: [] as Suggestion[], institutions: [] as Suggestion[] }
    for (const item of suggestions) {
      if (item.kind === "state") s.states.push(item)
      else if (item.kind === "county") s.counties.push(item)
      else s.institutions.push(item)
    }
    return s
  }, [suggestions])

  let runningIndex = -1

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <div className="relative">
        <Search
          size={iconSize}
          className={cn(
            "absolute top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none",
            iconPos
          )}
        />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={showDropdown}
          aria-autocomplete="list"
          autoFocus={autoFocus}
          value={value}
          placeholder={placeholder}
          onChange={(e) => {
            onChange(e.target.value)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          className={cn(
            "w-full rounded-lg border border-border bg-card text-foreground placeholder:text-muted-foreground outline-none transition-colors",
            "focus:border-primary focus:ring-2 focus:ring-primary/20",
            paddingLeft,
            value ? "pr-10" : "pr-4",
            sizeClasses,
            inputClassName
          )}
        />
        {value && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
          >
            <X size={iconSize - 2} />
          </button>
        )}
      </div>

      {showDropdown && (
        <div
          role="listbox"
          className="absolute left-0 right-0 mt-2 bg-card border border-border rounded-xl shadow-xl z-50 max-h-[420px] overflow-y-auto animate-fadeIn"
        >
          {suggestions.length === 0 ? (
            <div className="px-4 py-6 text-sm text-muted-foreground flex items-center gap-2 justify-center">
              <Sparkles size={14} />
              <span>No matches — try a state, county, or institution name.</span>
            </div>
          ) : (
            <div className="py-2">
              {groups.states.length > 0 && (
                <SuggestionGroup
                  title="Jurisdictions"
                  icon={<MapPin size={12} />}
                >
                  {groups.states.map((s) => {
                    runningIndex++
                    const idx = runningIndex
                    return (
                      <SuggestionRow
                        key={`state-${s.kind === "state" ? s.stateSlug : ""}`}
                        active={highlight === idx}
                        onMouseEnter={() => setHighlight(idx)}
                        onClick={() => pick(s)}
                        label={s.label}
                        sublabel={s.sublabel}
                        leading={
                          <span className="w-8 h-8 rounded-md bg-secondary text-xs font-bold text-muted-foreground flex items-center justify-center">
                            {s.kind === "state"
                              ? stateSlugToAbbr(s.stateSlug) ?? "US"
                              : ""}
                          </span>
                        }
                      />
                    )
                  })}
                </SuggestionGroup>
              )}

              {groups.counties.length > 0 && (
                <SuggestionGroup
                  title="Counties"
                  icon={<MapPin size={12} />}
                >
                  {groups.counties.map((s) => {
                    runningIndex++
                    const idx = runningIndex
                    return (
                      <SuggestionRow
                        key={`county-${s.kind === "county" ? s.stateSlug + "/" + s.countySlug : ""}`}
                        active={highlight === idx}
                        onMouseEnter={() => setHighlight(idx)}
                        onClick={() => pick(s)}
                        label={s.label}
                        sublabel={s.sublabel}
                        leading={
                          <span className="w-8 h-8 rounded-md bg-secondary text-muted-foreground flex items-center justify-center">
                            <MapPin size={14} />
                          </span>
                        }
                      />
                    )
                  })}
                </SuggestionGroup>
              )}

              {groups.institutions.length > 0 && (
                <SuggestionGroup
                  title="Institutions"
                  icon={<Building2 size={12} />}
                >
                  {groups.institutions.map((s) => {
                    runningIndex++
                    const idx = runningIndex
                    const CatIcon =
                      s.kind === "institution" ? getCategoryIcon(s.category) : Building2
                    return (
                      <SuggestionRow
                        key={`inst-${s.kind === "institution" ? s.institutionSlug : ""}`}
                        active={highlight === idx}
                        onMouseEnter={() => setHighlight(idx)}
                        onClick={() => pick(s)}
                        label={s.label}
                        sublabel={s.sublabel}
                        leading={
                          <span className="w-8 h-8 rounded-md bg-accent/30 text-accent-foreground flex items-center justify-center">
                            <CatIcon size={14} />
                          </span>
                        }
                      />
                    )
                  })}
                </SuggestionGroup>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function SuggestionGroup({
  title,
  icon,
  children,
}: {
  title: string
  icon: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="mb-1 last:mb-0">
      <div className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {icon}
        {title}
      </div>
      <div className="flex flex-col">{children}</div>
    </div>
  )
}

function SuggestionRow({
  active,
  onMouseEnter,
  onClick,
  label,
  sublabel,
  leading,
}: {
  active: boolean
  onMouseEnter: () => void
  onClick: () => void
  label: string
  sublabel: string
  leading: React.ReactNode
}) {
  return (
    <button
      type="button"
      role="option"
      aria-selected={active}
      onMouseEnter={onMouseEnter}
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 w-full px-3 py-2 text-left transition-colors",
        active ? "bg-secondary" : "hover:bg-secondary/60"
      )}
    >
      {leading}
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-foreground truncate">
          {label}
        </div>
        <div className="text-xs text-muted-foreground truncate">{sublabel}</div>
      </div>
      <ArrowRight
        size={14}
        className={cn(
          "text-muted-foreground shrink-0 transition-opacity",
          active ? "opacity-100" : "opacity-0"
        )}
      />
    </button>
  )
}
