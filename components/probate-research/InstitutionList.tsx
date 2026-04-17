"use client"

import { useEffect, useMemo, useState } from "react"
import { ChevronRight, ChevronDown, SearchX } from "lucide-react"
import * as Collapsible from "@radix-ui/react-collapsible"
import * as ScrollArea from "@radix-ui/react-scroll-area"
import { cn } from "@/lib/utils"
import {
  groupInstitutionsByCategory,
  getCategoryIcon,
} from "@/lib/institutionUtils"
import type { Institution } from "@/types/institution"

type Props = {
  filteredData: Institution[]
  selectedInstitutionSlug: string
  selectedCategory: string
  hasActiveSearch: boolean
  setParam: (key: string, value: string) => void
  setParams: (updates: Record<string, string | null>) => void
}

export function InstitutionList({
  filteredData,
  selectedInstitutionSlug,
  selectedCategory,
  hasActiveSearch,
  setParams,
}: Props) {
  const grouped = useMemo(
    () => groupInstitutionsByCategory(filteredData),
    [filteredData]
  )
  const groupKey = useMemo(
    () => grouped.map((g) => g.category).join("|"),
    [grouped]
  )

  const [expanded, setExpanded] = useState<Set<string>>(() => {
    const initial = new Set<string>()
    if (selectedCategory) initial.add(selectedCategory)
    return initial
  })

  // Expand all categories when there's an active search
  useEffect(() => {
    if (hasActiveSearch && groupKey) {
      setExpanded(new Set(groupKey.split("|").filter(Boolean)))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasActiveSearch, groupKey])

  useEffect(() => {
    if (selectedCategory) {
      setExpanded((prev) => {
        if (prev.has(selectedCategory)) return prev
        const next = new Set(prev)
        next.add(selectedCategory)
        return next
      })
    }
  }, [selectedCategory])

  // Ensure the category of the currently selected institution is expanded
  useEffect(() => {
    if (!selectedInstitutionSlug) return
    const inst = filteredData.find((i) => i.slug === selectedInstitutionSlug)
    if (inst) {
      setExpanded((prev) => {
        if (prev.has(inst.category)) return prev
        const next = new Set(prev)
        next.add(inst.category)
        return next
      })
    }
  }, [selectedInstitutionSlug, filteredData])

  const toggle = (cat: string) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(cat)) next.delete(cat)
      else next.add(cat)
      return next
    })
  }

  if (filteredData.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-16 text-muted-foreground">
        <SearchX size={32} className="mb-3" />
        <p className="text-sm">No institutions match your search</p>
      </div>
    )
  }

  return (
    <ScrollArea.Root className="h-full">
      <ScrollArea.Viewport className="h-full w-full">
        <div className="py-2">
          {grouped.map(({ category, items }) => {
            const isOpen = expanded.has(category)
            const Icon = getCategoryIcon(category)
            return (
              <Collapsible.Root
                key={category}
                open={isOpen}
                onOpenChange={() => toggle(category)}
              >
                <Collapsible.Trigger asChild>
                  <button
                    className={cn(
                      "flex items-center w-full px-3 py-2 text-sm hover:bg-secondary transition-colors text-left"
                    )}
                  >
                    {isOpen ? (
                      <ChevronDown
                        size={14}
                        className="mr-2 text-muted-foreground shrink-0"
                      />
                    ) : (
                      <ChevronRight
                        size={14}
                        className="mr-2 text-muted-foreground shrink-0"
                      />
                    )}
                    <Icon
                      size={14}
                      className="mr-2 text-muted-foreground shrink-0"
                    />
                    <span className="flex-1 font-medium text-foreground">
                      {category}
                    </span>
                    <span className="text-xs text-muted-foreground ml-2">
                      ({items.length})
                    </span>
                  </button>
                </Collapsible.Trigger>
                <Collapsible.Content>
                  {items.map((inst) => {
                    const isSelected = selectedInstitutionSlug === inst.slug
                    return (
                      <button
                        key={inst.slug}
                        onClick={() =>
                          setParams({
                            institution: inst.slug,
                            category: inst.category,
                            state: null,
                            county: null,
                          })
                        }
                        className={cn(
                          "flex items-center w-full pl-10 pr-3 py-1.5 text-sm transition-colors text-left",
                          isSelected
                            ? "bg-primary text-primary-foreground"
                            : "text-foreground hover:bg-secondary"
                        )}
                      >
                        <span className="flex-1 truncate">
                          {inst.institution_name}
                        </span>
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
