"use client"

import { useRef, useEffect, useState } from "react"
import Link from "next/link"
import {
  ChevronDown,
  ChevronUp,
  Check,
  Sparkles,
  RotateCcw,
  Landmark,
  MapPin,
  Layers,
} from "lucide-react"
import * as Select from "@radix-ui/react-select"
import { cn } from "@/lib/utils"
import { slugToDisplayName } from "@/lib/jurisdictionUtils"
import { listCategories } from "@/lib/institutionUtils"
import { SearchCombobox, type Suggestion } from "./SearchCombobox"
import type { JurisdictionState } from "@/types/jurisdiction"
import type { Institution } from "@/types/institution"
import type { ReadonlyURLSearchParams } from "next/navigation"

type Props = {
  jurisdictionData: JurisdictionState[]
  institutions: Institution[]
  searchParams: ReadonlyURLSearchParams
  setParam: (key: string, value: string) => void
  setParams: (updates: Record<string, string | null>) => void
}

const ALL_SENTINEL = "__all__"

const EFILING_OPTIONS = [
  { value: ALL_SENTINEL, label: "All E-Filing" },
  { value: "required", label: "E-Filing Required" },
  { value: "not-required", label: "E-Filing Not Required" },
  { value: "unknown", label: "E-Filing Unknown" },
]

function toSelectValue(param: string): string {
  return param === "" ? ALL_SENTINEL : param
}
function fromSelectValue(value: string): string {
  return value === ALL_SENTINEL ? "" : value
}

function SelectItem({
  value,
  children,
}: {
  value: string
  children: React.ReactNode
}) {
  return (
    <Select.Item
      value={value}
      className="flex items-center justify-between gap-2 px-3 py-2 text-sm text-foreground cursor-pointer rounded-md outline-none data-[highlighted]:bg-secondary"
    >
      <Select.ItemText>{children}</Select.ItemText>
      <Select.ItemIndicator>
        <Check size={14} className="text-primary" />
      </Select.ItemIndicator>
    </Select.Item>
  )
}

export function ResearchFilters({
  jurisdictionData,
  institutions,
  searchParams,
  setParam,
  setParams,
}: Props) {
  const q = searchParams.get("q") ?? ""
  const stateValue = searchParams.get("state") ?? ""
  const efilingValue = searchParams.get("efiling") ?? ""
  const categoryValue = searchParams.get("category") ?? ""
  const tab = (searchParams.get("tab") ?? "jurisdictions") as
    | "jurisdictions"
    | "institutions"

  const [localSearch, setLocalSearch] = useState(q)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    setLocalSearch(q)
  }, [q])

  const handleSearchChange = (value: string) => {
    setLocalSearch(value)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      setParam("q", value)
    }, 200)
  }

  const handleSelectSuggestion = (s: Suggestion) => {
    if (s.kind === "state") {
      setParams({
        tab: "jurisdictions",
        state: s.stateSlug,
        county: null,
        institution: null,
        category: null,
        q: "",
      })
      setLocalSearch("")
    } else if (s.kind === "county") {
      setParams({
        tab: "jurisdictions",
        state: s.stateSlug,
        county: s.countySlug,
        institution: null,
        category: null,
        q: "",
      })
      setLocalSearch("")
    } else {
      setParams({
        tab: "institutions",
        institution: s.institutionSlug,
        category: s.category,
        state: null,
        county: null,
        q: "",
      })
      setLocalSearch("")
    }
  }

  const sortedStates = [...jurisdictionData].sort((a, b) =>
    slugToDisplayName(a.slug).localeCompare(slugToDisplayName(b.slug))
  )

  // Jurisdiction coverage badge. The Jurisdictions tab navigates a
  // two-level index (state → county), but the number that actually
  // signals product coverage is the total county count — 3,100 across
  // the current dataset. We floor to the nearest 500 and append "+" so
  // the indicator stays honest as the dataset grows without bumping
  // marketing numbers on every county addition.
  const totalCountyCount = jurisdictionData.reduce(
    (acc, s) => acc + (s.countyCount ?? 0),
    0
  )
  const jurisdictionBadge: string =
    totalCountyCount < 1000
      ? String(totalCountyCount)
      : `${(Math.floor(totalCountyCount / 500) * 500).toLocaleString()}+`

  const categories = listCategories(institutions)

  const hasActiveFilters = Boolean(
    q || stateValue || efilingValue || categoryValue
  )

  const handleReset = () => {
    setLocalSearch("")
    setParams({
      q: null,
      state: null,
      county: null,
      efiling: null,
      category: null,
      institution: null,
    })
  }

  const setTab = (next: "jurisdictions" | "institutions") => {
    // Switching tabs clears the cross-tab selection, keeps the search query
    if (next === "jurisdictions") {
      setParams({
        tab: "jurisdictions",
        institution: null,
        category: null,
      })
    } else {
      setParams({
        tab: "institutions",
        state: null,
        county: null,
        efiling: null,
      })
    }
  }

  return (
    <div className="flex flex-col gap-3 px-4 py-3 border-b border-border bg-card flex-shrink-0">
      {/* Row 1: brand + unified search + reset */}
      <div className="flex items-center gap-3">
        <Link
          href="/"
          className="flex items-center gap-2 text-foreground hover:text-primary transition-colors shrink-0"
        >
          <div className="w-7 h-7 rounded-md bg-primary text-primary-foreground flex items-center justify-center">
            <Sparkles size={14} />
          </div>
          <span className="font-semibold text-sm whitespace-nowrap hidden sm:inline">
            SAUL-Manac
          </span>
        </Link>
        <div className="w-px h-5 bg-border hidden sm:block" />
        <div className="flex-1 min-w-0 max-w-xl">
          <SearchCombobox
            jurisdictionData={jurisdictionData}
            institutions={institutions}
            value={localSearch}
            onChange={handleSearchChange}
            onSelectSuggestion={handleSelectSuggestion}
            onClear={() => setParam("q", "")}
            placeholder="Search jurisdictions, counties, or institutions…"
            size="sm"
          />
        </div>
        <button
          type="button"
          onClick={handleReset}
          disabled={!hasActiveFilters}
          className={cn(
            "ml-auto shrink-0 inline-flex items-center gap-1.5 h-9 px-3 text-sm rounded-md border transition-colors",
            hasActiveFilters
              ? "border-border bg-card text-foreground hover:bg-secondary"
              : "border-border bg-card text-muted-foreground opacity-50 cursor-not-allowed"
          )}
          title="Clear all filters"
        >
          <RotateCcw size={14} />
          <span className="hidden md:inline">Reset</span>
        </button>
      </div>

      {/* Row 2: tabs + contextual filters */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Dataset"
          className="inline-flex rounded-lg border border-border bg-secondary p-0.5"
        >
          <TabButton
            active={tab === "jurisdictions"}
            onClick={() => setTab("jurisdictions")}
            icon={<MapPin size={14} />}
            label="Jurisdictions"
            count={jurisdictionBadge}
          />
          <TabButton
            active={tab === "institutions"}
            onClick={() => setTab("institutions")}
            icon={<Landmark size={14} />}
            label="Institutions"
            count={institutions.length}
          />
        </div>

        <div className="hidden md:block w-px h-6 bg-border mx-1" />

        {/* Contextual filters — depend on active tab */}
        {tab === "jurisdictions" ? (
          <>
            <Select.Root
              value={toSelectValue(stateValue)}
              onValueChange={(value) =>
                setParams({
                  state: fromSelectValue(value) || null,
                  county: null,
                })
              }
            >
              <Select.Trigger
                className={cn(
                  "flex items-center gap-2 h-9 px-3 text-sm rounded-md border border-border bg-card hover:border-muted-foreground outline-none transition-colors min-w-[140px]",
                  stateValue ? "text-foreground" : "text-muted-foreground"
                )}
              >
                <MapPin size={14} className="text-muted-foreground" />
                <Select.Value placeholder="All Jurisdictions" />
                <Select.Icon className="ml-auto">
                  <ChevronDown
                    size={14}
                    className="text-muted-foreground"
                  />
                </Select.Icon>
              </Select.Trigger>
              <Select.Portal>
                <Select.Content
                  className="z-50 bg-card rounded-lg border border-border shadow-lg p-1 max-h-72 overflow-hidden"
                  position="popper"
                  sideOffset={4}
                >
                  <Select.ScrollUpButton className="flex items-center justify-center py-1 text-muted-foreground">
                    <ChevronUp size={14} />
                  </Select.ScrollUpButton>
                  <Select.Viewport className="max-h-64 overflow-y-auto">
                    <SelectItem value={ALL_SENTINEL}>All Jurisdictions</SelectItem>
                    {sortedStates.map((state) => (
                      <SelectItem key={state.slug} value={state.slug}>
                        {slugToDisplayName(state.slug)}
                      </SelectItem>
                    ))}
                  </Select.Viewport>
                  <Select.ScrollDownButton className="flex items-center justify-center py-1 text-muted-foreground">
                    <ChevronDown size={14} />
                  </Select.ScrollDownButton>
                </Select.Content>
              </Select.Portal>
            </Select.Root>

            <Select.Root
              value={toSelectValue(efilingValue)}
              onValueChange={(value) =>
                setParam("efiling", fromSelectValue(value))
              }
            >
              <Select.Trigger
                className={cn(
                  "flex items-center gap-2 h-9 px-3 text-sm rounded-md border border-border bg-card hover:border-muted-foreground outline-none transition-colors min-w-[160px]",
                  efilingValue ? "text-foreground" : "text-muted-foreground"
                )}
              >
                <Layers size={14} className="text-muted-foreground" />
                <Select.Value placeholder="All E-Filing" />
                <Select.Icon className="ml-auto">
                  <ChevronDown
                    size={14}
                    className="text-muted-foreground"
                  />
                </Select.Icon>
              </Select.Trigger>
              <Select.Portal>
                <Select.Content
                  className="z-50 bg-card rounded-lg border border-border shadow-lg p-1"
                  position="popper"
                  sideOffset={4}
                >
                  <Select.Viewport>
                    {EFILING_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </Select.Viewport>
                </Select.Content>
              </Select.Portal>
            </Select.Root>
          </>
        ) : (
          <Select.Root
            value={toSelectValue(categoryValue)}
            onValueChange={(value) =>
              setParams({
                category: fromSelectValue(value) || null,
                institution: null,
              })
            }
          >
            <Select.Trigger
              className={cn(
                "flex items-center gap-2 h-9 px-3 text-sm rounded-md border border-border bg-card hover:border-muted-foreground outline-none transition-colors min-w-[200px]",
                categoryValue ? "text-foreground" : "text-muted-foreground"
              )}
            >
              <Landmark size={14} className="text-muted-foreground" />
              <Select.Value placeholder="All Categories" />
              <Select.Icon className="ml-auto">
                <ChevronDown size={14} className="text-muted-foreground" />
              </Select.Icon>
            </Select.Trigger>
            <Select.Portal>
              <Select.Content
                className="z-50 bg-card rounded-lg border border-border shadow-lg p-1 max-h-72 overflow-hidden"
                position="popper"
                sideOffset={4}
              >
                <Select.ScrollUpButton className="flex items-center justify-center py-1 text-muted-foreground">
                  <ChevronUp size={14} />
                </Select.ScrollUpButton>
                <Select.Viewport className="max-h-64 overflow-y-auto">
                  <SelectItem value={ALL_SENTINEL}>All Categories</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </Select.Viewport>
                <Select.ScrollDownButton className="flex items-center justify-center py-1 text-muted-foreground">
                  <ChevronDown size={14} />
                </Select.ScrollDownButton>
              </Select.Content>
            </Select.Portal>
          </Select.Root>
        )}

        {/* Active filter chips */}
        <ActiveFilterChips
          q={q}
          stateValue={stateValue}
          efilingValue={efilingValue}
          tab={tab}
          setParams={setParams}
          setLocalSearch={setLocalSearch}
        />
      </div>
    </div>
  )
}

function TabButton({
  active,
  onClick,
  icon,
  label,
  count,
}: {
  active: boolean
  onClick: () => void
  icon: React.ReactNode
  label: string
  // Accepts a plain count (e.g. 160) or a pre-formatted coverage badge
  // (e.g. "3,000+") so the Jurisdictions tab can advertise county-level
  // depth without churning the number on every county addition.
  count: number | string
  }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 px-3 h-8 rounded-md text-sm font-medium transition-colors",
        active
          ? "bg-card text-foreground shadow-sm"
          : "text-muted-foreground hover:text-foreground"
      )}
    >
      {icon}
      <span>{label}</span>
      <span
        className={cn(
          "text-xs rounded px-1.5 py-0.5",
          active
            ? "bg-secondary text-muted-foreground"
            : "bg-card/60 text-muted-foreground"
        )}
      >
        {count}
      </span>
    </button>
  )
}

function ActiveFilterChips({
  q,
  stateValue,
  efilingValue,
  tab,
  setParams,
  setLocalSearch,
}: {
  q: string
  stateValue: string
  efilingValue: string
  tab: "jurisdictions" | "institutions"
  setParams: (updates: Record<string, string | null>) => void
  setLocalSearch: (v: string) => void
}) {
  const chips: { key: string; label: string; onRemove: () => void }[] = []

  if (q) {
    chips.push({
      key: "q",
      label: `Search: "${q}"`,
      onRemove: () => {
        setLocalSearch("")
        setParams({ q: null })
      },
    })
  }
  if (tab === "jurisdictions" && stateValue) {
    chips.push({
      key: "state",
      label: `State: ${slugToDisplayName(stateValue)}`,
      onRemove: () => setParams({ state: null, county: null }),
    })
  }
  if (tab === "jurisdictions" && efilingValue) {
    const m: Record<string, string> = {
      required: "E-Filing Required",
      "not-required": "E-Filing Not Required",
      unknown: "E-Filing Unknown",
    }
    chips.push({
      key: "efiling",
      label: m[efilingValue] ?? efilingValue,
      onRemove: () => setParams({ efiling: null }),
    })
  }
  // Category is intentionally not surfaced as an active-filter chip —
  // it is already represented by the dedicated category dropdown in the
  // filter bar, so adding a chip here would duplicate the same signal.

  if (chips.length === 0) return null

  return (
    <div className="flex flex-wrap items-center gap-1.5 ml-auto">
      {chips.map((c) => (
        <span
          key={c.key}
          className="inline-flex items-center gap-1 h-7 pl-2 pr-1 rounded-full bg-accent/30 text-accent-foreground text-xs"
        >
          {c.label}
          <button
            type="button"
            aria-label={`Remove filter ${c.label}`}
            onClick={c.onRemove}
            className="w-5 h-5 rounded-full hover:bg-accent/50 flex items-center justify-center"
          >
            <span aria-hidden>×</span>
          </button>
        </span>
      ))}
    </div>
  )
}
