"use client"

import { useState, useEffect } from "react"
import { ChevronRight, ChevronDown, SearchX, Zap } from "lucide-react"
import * as Collapsible from "@radix-ui/react-collapsible"
import * as ScrollArea from "@radix-ui/react-scroll-area"
import { cn } from "@/lib/utils"
import { slugToDisplayName } from "@/lib/jurisdictionUtils"
import type { JurisdictionState } from "@/types/jurisdiction"

type Props = {
  filteredData: JurisdictionState[]
  selectedStateSlug: string
  selectedCountySlug: string
  hasActiveSearch: boolean
  setParam: (key: string, value: string) => void
  setParams: (updates: Record<string, string | null>) => void
}

export function StateCountyList({
  filteredData,
  selectedStateSlug,
  selectedCountySlug,
  hasActiveSearch,
  setParam,
  setParams,
}: Props) {
  const [expandedStates, setExpandedStates] = useState<Set<string>>(
    () => new Set(selectedStateSlug ? [selectedStateSlug] : [])
  )

  // When search is active, expand all visible states
  useEffect(() => {
    if (hasActiveSearch) {
      setExpandedStates(new Set(filteredData.map((s) => s.slug)))
    }
  }, [hasActiveSearch, filteredData])

  // When a state param is set externally, expand it
  useEffect(() => {
    if (selectedStateSlug) {
      setExpandedStates((prev) => {
        if (prev.has(selectedStateSlug)) return prev
        const next = new Set(prev)
        next.add(selectedStateSlug)
        return next
      })
    }
  }, [selectedStateSlug])

  const toggleState = (slug: string) => {
    setExpandedStates((prev) => {
      const next = new Set(prev)
      if (next.has(slug)) {
        next.delete(slug)
      } else {
        next.add(slug)
      }
      return next
    })
  }

  const selectCounty = (stateSlug: string, countySlug: string) => {
    setParams({ state: stateSlug, county: countySlug })
  }

  if (filteredData.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-16 text-muted-foreground">
        <SearchX size={32} className="mb-3" />
        <p className="text-sm">No counties match your search</p>
      </div>
    )
  }

  return (
    <ScrollArea.Root className="h-full">
      <ScrollArea.Viewport className="h-full w-full">
        <div className="py-2">
          {filteredData.map((state) => {
            const isExpanded = expandedStates.has(state.slug)
            const isStateSelected = selectedStateSlug === state.slug

            return (
              <Collapsible.Root
                key={state.slug}
                open={isExpanded}
                onOpenChange={() => toggleState(state.slug)}
              >
                <Collapsible.Trigger asChild>
                  <button
                    className={cn(
                      "flex items-center w-full px-3 py-2 text-sm hover:bg-secondary transition-colors text-left",
                      isStateSelected && !selectedCountySlug && "bg-secondary"
                    )}
                    onClick={() => setParam("state", state.slug)}
                  >
                    {isExpanded ? (
                      <ChevronDown size={14} className="mr-2 text-muted-foreground shrink-0" />
                    ) : (
                      <ChevronRight size={14} className="mr-2 text-muted-foreground shrink-0" />
                    )}
                    <span className="flex-1 font-medium text-foreground">
                      {slugToDisplayName(state.slug)}
                    </span>
                    <span className="text-xs text-muted-foreground ml-2">
                      ({state.counties.length})
                    </span>
                  </button>
                </Collapsible.Trigger>
                <Collapsible.Content>
                  {[...state.counties]
                    .sort((a, b) => slugToDisplayName(a.slug).localeCompare(slugToDisplayName(b.slug)))
                    .map((county) => {
                      const isSelected =
                        isStateSelected && selectedCountySlug === county.slug

                      return (
                        <button
                          key={county.slug}
                          onClick={() => selectCounty(state.slug, county.slug)}
                          className={cn(
                            "flex items-center w-full pl-8 pr-3 py-1.5 text-sm transition-colors text-left",
                            isSelected
                              ? "bg-primary text-primary-foreground"
                              : "text-foreground hover:bg-secondary"
                          )}
                        >
                          <span className="flex-1">{slugToDisplayName(county.slug)}</span>
                          {county.efilingRequired === true && (
                            <Zap
                              size={12}
                              className={cn(
                                "ml-1 shrink-0",
                                isSelected ? "text-primary-foreground" : "text-accent-foreground"
                              )}
                            />
                          )}
                        </button>
                      )
                    })}
                </Collapsible.Content>
              </Collapsible.Root>
            )
          })}
        </div>
      </ScrollArea.Viewport>
      <ScrollArea.Scrollbar
        orientation="vertical"
        className="flex select-none touch-none p-0.5 w-2 bg-transparent transition-colors hover:bg-secondary"
      >
        <ScrollArea.Thumb className="flex-1 bg-muted rounded-full relative" />
      </ScrollArea.Scrollbar>
    </ScrollArea.Root>
  )
}
