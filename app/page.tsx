"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  MapPin,
  ChevronRight,
  FileText,
  Scale,
  Building2,
  Sparkles,
  ArrowRight,
  Landmark,
} from "lucide-react"
import rawJurisdictionData from "../swiftprobate_full.json"
import rawInstitutions from "../swiftprobate_institutions.json"
import type { JurisdictionState } from "@/types/jurisdiction"
import type { Institution } from "@/types/institution"
import { slugToDisplayName, stateSlugToAbbr } from "@/lib/jurisdictionUtils"
import {
  groupInstitutionsByCategory,
  getCategoryIcon,
} from "@/lib/institutionUtils"
import { SearchCombobox, type Suggestion } from "@/components/probate-research/SearchCombobox"

const jurisdictionData = rawJurisdictionData as JurisdictionState[]
const institutionData = rawInstitutions as Institution[]

// Group states by region
const REGIONS: Record<string, string[]> = {
  Northeast: [
    "connecticut",
    "maine",
    "massachusetts",
    "new-hampshire",
    "new-jersey",
    "new-york",
    "pennsylvania",
    "rhode-island",
    "vermont",
  ],
  Southeast: [
    "alabama",
    "arkansas",
    "florida",
    "georgia",
    "kentucky",
    "louisiana",
    "maryland",
    "mississippi",
    "north-carolina",
    "south-carolina",
    "tennessee",
    "virginia",
    "west-virginia",
    "district-of-columbia",
    "delaware",
  ],
  Midwest: [
    "illinois",
    "indiana",
    "iowa",
    "kansas",
    "michigan",
    "minnesota",
    "missouri",
    "nebraska",
    "north-dakota",
    "ohio",
    "south-dakota",
    "wisconsin",
  ],
  Southwest: ["arizona", "new-mexico", "oklahoma", "texas"],
  West: [
    "alaska",
    "california",
    "colorado",
    "hawaii",
    "idaho",
    "montana",
    "nevada",
    "oregon",
    "utah",
    "washington",
    "wyoming",
  ],
}

type Dataset = "all" | "jurisdictions" | "institutions"

export default function ResearchNexusLanding() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [activeRegion, setActiveRegion] = useState<string | null>(null)
  const [dataset, setDataset] = useState<Dataset>("all")

  const filteredStates = useMemo(() => {
    const query = searchQuery.toLowerCase().trim()
    if (!query) return jurisdictionData

    return jurisdictionData.filter((state) => {
      const stateName = slugToDisplayName(state.slug).toLowerCase()
      const stateAbbr = (stateSlugToAbbr(state.slug) || "").toLowerCase()
      if (stateName.includes(query) || stateAbbr.includes(query)) return true
      return state.counties.some((county) =>
        slugToDisplayName(county.slug).toLowerCase().includes(query)
      )
    })
  }, [searchQuery])

  const statesInRegion = useMemo(() => {
    if (!activeRegion) return filteredStates
    const regionSlugs = REGIONS[activeRegion] || []
    return filteredStates.filter((state) => regionSlugs.includes(state.slug))
  }, [activeRegion, filteredStates])

  const totalCounties = useMemo(
    () =>
      jurisdictionData.reduce((acc, state) => acc + state.counties.length, 0),
    []
  )

  const groupedInstitutions = useMemo(
    () => groupInstitutionsByCategory(institutionData),
    []
  )

  const handleSelectSuggestion = (s: Suggestion) => {
    const params = new URLSearchParams()
    if (s.kind === "state") {
      params.set("tab", "jurisdictions")
      params.set("state", s.stateSlug)
    } else if (s.kind === "county") {
      params.set("tab", "jurisdictions")
      params.set("state", s.stateSlug)
      params.set("county", s.countySlug)
    } else {
      params.set("tab", "institutions")
      params.set("institution", s.institutionSlug)
      params.set("category", s.category)
    }
    router.push(`/probate-research?${params.toString()}`)
  }

  return (
    <div className="min-h-screen bg-secondary">
      {/* Header */}
      <header className="bg-primary text-primary-foreground">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-md bg-accent text-accent-foreground flex items-center justify-center">
              <Sparkles size={16} />
            </div>
            <span className="text-lg font-semibold">Alix Research Nexus</span>
          </div>
          <Link
            href="/probate-research"
            className="hidden sm:inline-flex items-center gap-1.5 text-sm text-primary-foreground/80 hover:text-primary-foreground transition-colors"
          >
            Open workspace
            <ArrowRight size={14} />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-primary text-primary-foreground pb-16 pt-14">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent/20 text-accent mb-5 text-xs font-medium tracking-wide uppercase">
            <Sparkles size={12} />
            Institutional intelligence for probate professionals
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-balance mb-4">
            One search. Every jurisdiction. Every institution.
          </h1>
          <p className="text-lg text-primary-foreground/70 max-w-2xl mx-auto mb-8 text-pretty">
            Search probate courts across the United States and the
            institutions that hold your decedent&apos;s assets — filter by
            state, county, or institution to move faster.
          </p>

          {/* Hero Autocomplete Search */}
          <div className="max-w-2xl mx-auto text-left">
            <SearchCombobox
              jurisdictionData={jurisdictionData}
              institutions={institutionData}
              value={searchQuery}
              onChange={setSearchQuery}
              onSelectSuggestion={handleSelectSuggestion}
              placeholder="Try 'Harris County', 'Chase', or 'California'…"
              size="lg"
              inputClassName="shadow-xl"
            />
            <p className="mt-3 text-xs text-primary-foreground/60 text-center">
              Start typing to see live suggestions across states, counties, and
              institutions. Use ↑ ↓ to navigate, Enter to open.
            </p>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="bg-card border-b border-border py-6">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-wrap justify-center gap-8 md:gap-16">
            <Stat
              value={jurisdictionData.length.toString()}
              label="States & Territories"
            />
            <Stat
              value={totalCounties.toLocaleString()}
              label="Counties Covered"
            />
            <Stat
              value={institutionData.length.toString()}
              label="Institutions Tracked"
            />
            <Stat
              value={groupedInstitutions.length.toString()}
              label="Institution Categories"
            />
          </div>
        </div>
      </section>

      {/* Dataset Toggle */}
      <section className="bg-muted border-b border-border py-4">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted-foreground mr-2">Browse:</span>
            <DatasetButton
              active={dataset === "all"}
              onClick={() => setDataset("all")}
            >
              All Datasets
            </DatasetButton>
            <DatasetButton
              active={dataset === "jurisdictions"}
              onClick={() => setDataset("jurisdictions")}
            >
              <MapPin size={14} className="mr-1.5" />
              Jurisdictions
            </DatasetButton>
            <DatasetButton
              active={dataset === "institutions"}
              onClick={() => setDataset("institutions")}
            >
              <Landmark size={14} className="mr-1.5" />
              Institutions
            </DatasetButton>
          </div>
        </div>
      </section>

      {/* Jurisdictions Section */}
      {(dataset === "all" || dataset === "jurisdictions") && (
        <section className="py-12">
          <div className="max-w-7xl mx-auto px-6">
            <SectionHeading
              eyebrow="Jurisdictions"
              title="Probate courts by state"
              description="Court filing requirements, fees, timelines, and local rules across every state."
            />

            {/* Region Filter */}
            <div className="flex flex-wrap items-center gap-2 mb-6">
              <span className="text-sm text-muted-foreground mr-2">
                Region:
              </span>
              <RegionButton
                active={activeRegion === null}
                onClick={() => setActiveRegion(null)}
              >
                All
              </RegionButton>
              {Object.keys(REGIONS).map((region) => (
                <RegionButton
                  key={region}
                  active={activeRegion === region}
                  onClick={() => setActiveRegion(region)}
                >
                  {region}
                </RegionButton>
              ))}
            </div>

            {statesInRegion.length === 0 ? (
              <EmptyState />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {statesInRegion.map((state) => (
                  <StateCard key={state.slug} state={state} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Institutions Section */}
      {(dataset === "all" || dataset === "institutions") && (
        <section
          className={`py-12 ${dataset === "all" ? "bg-card border-t border-border" : ""}`}
        >
          <div className="max-w-7xl mx-auto px-6">
            <SectionHeading
              eyebrow="Institutions"
              title="Banks, brokerages & providers"
              description="Estate services contacts, notification processes, and required documents for the institutions holding the estate's assets."
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {groupedInstitutions.map(({ category, items }) => (
                <CategoryCard
                  key={category}
                  category={category}
                  count={items.length}
                  sampleNames={items.slice(0, 3).map((i) => i.institution_name)}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Features Section */}
      <section className="bg-card border-t border-border py-16">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-2xl font-bold text-foreground text-center mb-12">
            What You&apos;ll Find
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<Building2 className="w-6 h-6" />}
              title="Courthouse & Estate Contacts"
              description="Verified phone, fax, addresses, and hours for probate courts and institutional estate services teams."
            />
            <FeatureCard
              icon={<FileText className="w-6 h-6" />}
              title="Filing & Notification Requirements"
              description="Step-by-step filing procedures for courts and notification processes for every institution category."
            />
            <FeatureCard
              icon={<Scale className="w-6 h-6" />}
              title="Fees, Timelines & Forms"
              description="Current filing fees, realistic timelines, and required forms — standardized across jurisdictions and institutions."
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-primary text-primary-foreground/70 py-8">
        <div className="max-w-7xl mx-auto px-6 text-center text-sm">
          <p className="text-primary-foreground">Alix Research Nexus</p>
          <p className="mt-1">
            Institutional and jurisdictional data sourced from official court
            records and institutional estate services.
          </p>
        </div>
      </footer>
    </div>
  )
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center">
      <div className="text-3xl font-bold text-foreground">{value}</div>
      <div className="text-sm text-muted-foreground">{label}</div>
    </div>
  )
}

function DatasetButton({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
        active
          ? "bg-primary text-primary-foreground"
          : "bg-card text-muted-foreground hover:bg-border border border-border"
      }`}
    >
      {children}
    </button>
  )
}

function RegionButton({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
        active
          ? "bg-primary text-primary-foreground"
          : "bg-card text-muted-foreground hover:bg-border border border-border"
      }`}
    >
      {children}
    </button>
  )
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string
  title: string
  description: string
}) {
  return (
    <div className="mb-8 max-w-2xl">
      <div className="text-xs font-semibold uppercase tracking-widest text-accent-foreground/80 mb-2">
        {eyebrow}
      </div>
      <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2 text-balance">
        {title}
      </h2>
      <p className="text-sm md:text-base text-muted-foreground text-pretty">
        {description}
      </p>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="text-center py-16">
      <MapPin className="w-12 h-12 text-muted mx-auto mb-4" />
      <h3 className="text-lg font-medium text-foreground mb-2">
        No matches found
      </h3>
      <p className="text-muted-foreground">
        Try adjusting your search or filter criteria.
      </p>
    </div>
  )
}

function StateCard({ state }: { state: JurisdictionState }) {
  const stateName = slugToDisplayName(state.slug)
  const stateAbbr = stateSlugToAbbr(state.slug) || ""
  const countyCount = state.counties.length

  return (
    <Link
      href={`/probate-research?tab=jurisdictions&state=${state.slug}`}
      className="group bg-card rounded-xl border border-border p-5 hover:border-primary hover:shadow-md transition-all"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-secondary rounded-lg flex items-center justify-center text-sm font-bold text-muted-foreground group-hover:bg-accent group-hover:text-accent-foreground transition-colors">
            {stateAbbr}
          </div>
          <div>
            <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
              {stateName}
            </h3>
            <p className="text-xs text-muted-foreground">
              {countyCount} {countyCount === 1 ? "county" : "counties"}
            </p>
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-muted group-hover:text-primary transition-colors" />
      </div>
      {state.smallEstateThreshold && (
        <div className="text-xs text-muted-foreground bg-secondary rounded-lg px-3 py-2">
          Small estate threshold: $
          {state.smallEstateThreshold.toLocaleString()}
        </div>
      )}
    </Link>
  )
}

function CategoryCard({
  category,
  count,
  sampleNames,
}: {
  category: string
  count: number
  sampleNames: string[]
}) {
  const Icon = getCategoryIcon(category)
  const href = `/probate-research?tab=institutions&category=${encodeURIComponent(
    category
  )}`
  return (
    <Link
      href={href}
      className="group bg-card rounded-xl border border-border p-5 hover:border-primary hover:shadow-md transition-all flex flex-col"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-lg bg-accent/30 text-accent-foreground flex items-center justify-center group-hover:bg-accent transition-colors">
          <Icon size={18} />
        </div>
        <ChevronRight className="w-5 h-5 text-muted group-hover:text-primary transition-colors" />
      </div>
      <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors text-pretty">
        {category}
      </h3>
      <p className="text-xs text-muted-foreground mt-1 mb-3">
        {count} {count === 1 ? "institution" : "institutions"}
      </p>
      <p className="text-xs text-muted-foreground mt-auto line-clamp-2">
        {sampleNames.join(" · ")}
      </p>
    </Link>
  )
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <div className="text-center">
      <div className="w-14 h-14 bg-accent rounded-2xl flex items-center justify-center mx-auto mb-4 text-accent-foreground">
        {icon}
      </div>
      <h3 className="font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">
        {description}
      </p>
    </div>
  )
}
