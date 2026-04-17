"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { Search, MapPin, ChevronRight, FileText, Scale, Building2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import rawJurisdictionData from "../swiftprobate_full.json"
import type { JurisdictionState } from "@/types/jurisdiction"
import { slugToDisplayName, stateSlugToAbbr } from "@/lib/jurisdictionUtils"

const jurisdictionData = rawJurisdictionData as JurisdictionState[]

// Group states by region
const REGIONS: Record<string, string[]> = {
  "Northeast": ["connecticut", "maine", "massachusetts", "new-hampshire", "new-jersey", "new-york", "pennsylvania", "rhode-island", "vermont"],
  "Southeast": ["alabama", "arkansas", "florida", "georgia", "kentucky", "louisiana", "maryland", "mississippi", "north-carolina", "south-carolina", "tennessee", "virginia", "west-virginia", "district-of-columbia", "delaware"],
  "Midwest": ["illinois", "indiana", "iowa", "kansas", "michigan", "minnesota", "missouri", "nebraska", "north-dakota", "ohio", "south-dakota", "wisconsin"],
  "Southwest": ["arizona", "new-mexico", "oklahoma", "texas"],
  "West": ["alaska", "california", "colorado", "hawaii", "idaho", "montana", "nevada", "oregon", "utah", "washington", "wyoming"],
}

export default function ProbateResearchLanding() {
  const [searchQuery, setSearchQuery] = useState("")
  const [activeRegion, setActiveRegion] = useState<string | null>(null)

  const filteredStates = useMemo(() => {
    const query = searchQuery.toLowerCase().trim()
    if (!query) return jurisdictionData

    return jurisdictionData.filter((state) => {
      const stateName = slugToDisplayName(state.slug).toLowerCase()
      const stateAbbr = (stateSlugToAbbr(state.slug) || "").toLowerCase()
      
      // Check if state name or abbreviation matches
      if (stateName.includes(query) || stateAbbr.includes(query)) {
        return true
      }
      
      // Check if any county name matches
      return state.counties.some((county) => {
        const countyName = slugToDisplayName(county.slug).toLowerCase()
        return countyName.includes(query)
      })
    })
  }, [searchQuery])

  const statesInRegion = useMemo(() => {
    if (!activeRegion) return filteredStates

    const regionSlugs = REGIONS[activeRegion] || []
    return filteredStates.filter((state) => regionSlugs.includes(state.slug))
  }, [activeRegion, filteredStates])

  const totalCounties = useMemo(() => {
    return jurisdictionData.reduce((acc, state) => acc + state.counties.length, 0)
  }, [])

  return (
    <div className="min-h-screen bg-secondary">
      {/* Header */}
      <header className="bg-primary text-primary-foreground">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Scale className="w-6 h-6 text-accent" />
            <span className="text-lg font-semibold">Alix Probate Research</span>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-primary text-primary-foreground pb-16 pt-12">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-balance mb-4">
            Probate Requirements by Jurisdiction
          </h1>
          <p className="text-lg text-primary-foreground/70 max-w-2xl mx-auto mb-8 text-pretty">
            Access comprehensive probate filing information for courts across the United States. 
            Find courthouse details, filing fees, required forms, and local requirements.
          </p>

          {/* Search Bar */}
          <div className="relative max-w-xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by state or county name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-14 pl-12 pr-4 text-base bg-card border-0 text-foreground placeholder:text-muted-foreground rounded-xl shadow-lg"
            />
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="bg-card border-b border-border py-6">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-wrap justify-center gap-8 md:gap-16">
            <div className="text-center">
              <div className="text-3xl font-bold text-foreground">{jurisdictionData.length}</div>
              <div className="text-sm text-muted-foreground">States & Territories</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-foreground">{totalCounties.toLocaleString()}</div>
              <div className="text-sm text-muted-foreground">Counties Covered</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-foreground">50+</div>
              <div className="text-sm text-muted-foreground">Data Points Per County</div>
            </div>
          </div>
        </div>
      </section>

      {/* Region Filter */}
      <section className="bg-muted border-b border-border py-4">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted-foreground mr-2">Filter by region:</span>
            <button
              onClick={() => setActiveRegion(null)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeRegion === null
                  ? "bg-primary text-primary-foreground"
                  : "bg-card text-muted-foreground hover:bg-border border border-border"
              }`}
            >
              All States
            </button>
            {Object.keys(REGIONS).map((region) => (
              <button
                key={region}
                onClick={() => setActiveRegion(region)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeRegion === region
                    ? "bg-primary text-primary-foreground"
                    : "bg-card text-muted-foreground hover:bg-border border border-border"
                }`}
              >
                {region}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* States Grid */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-6">
          {statesInRegion.length === 0 ? (
            <div className="text-center py-16">
              <MapPin className="w-12 h-12 text-muted mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">No states found</h3>
              <p className="text-muted-foreground">Try adjusting your search or filter criteria.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {statesInRegion.map((state) => (
                <StateCard key={state.slug} state={state} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-card border-t border-border py-16">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-2xl font-bold text-foreground text-center mb-12">
            What You&apos;ll Find
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<Building2 className="w-6 h-6" />}
              title="Courthouse Details"
              description="Complete contact information including addresses, phone numbers, fax, and office hours for each probate court."
            />
            <FeatureCard
              icon={<FileText className="w-6 h-6" />}
              title="Filing Requirements"
              description="Step-by-step filing procedures, required forms, local requirements, and e-filing information where available."
            />
            <FeatureCard
              icon={<Scale className="w-6 h-6" />}
              title="Fees & Timelines"
              description="Current filing fees, payment methods accepted, and estimated processing timelines for each jurisdiction."
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-primary text-primary-foreground/70 py-8">
        <div className="max-w-7xl mx-auto px-6 text-center text-sm">
          <p className="text-primary-foreground">Alix Probate Research Database</p>
          <p className="mt-1">Data sourced from official court records and legal resources.</p>
        </div>
      </footer>
    </div>
  )
}

function StateCard({ state }: { state: JurisdictionState }) {
  const stateName = slugToDisplayName(state.slug)
  const stateAbbr = stateSlugToAbbr(state.slug) || ""
  const countyCount = state.counties.length

  return (
    <Link
      href={`/probate-research?state=${state.slug}`}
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
          Small estate threshold: ${state.smallEstateThreshold.toLocaleString()}
        </div>
      )}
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
      <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
    </div>
  )
}
