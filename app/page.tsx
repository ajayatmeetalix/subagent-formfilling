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
    <div className="min-h-screen bg-[#f8f7f5]">
      {/* Header */}
      <header className="bg-[#2d2d2d] text-white">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Scale className="w-6 h-6 text-[#a99fe3]" />
            <span className="text-lg font-semibold">Probate Research</span>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-[#2d2d2d] text-white pb-16 pt-12">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-balance mb-4">
            Probate Requirements by Jurisdiction
          </h1>
          <p className="text-lg text-[#a0a0a0] max-w-2xl mx-auto mb-8 text-pretty">
            Access comprehensive probate filing information for courts across the United States. 
            Find courthouse details, filing fees, required forms, and local requirements.
          </p>

          {/* Search Bar */}
          <div className="relative max-w-xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6b675f]" />
            <Input
              type="text"
              placeholder="Search by state or county name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-14 pl-12 pr-4 text-base bg-white border-0 text-[#3d3d3d] placeholder:text-[#9b9b9b] rounded-xl shadow-lg"
            />
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="bg-white border-b border-[#e5e5e5] py-6">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-wrap justify-center gap-8 md:gap-16">
            <div className="text-center">
              <div className="text-3xl font-bold text-[#3d3d3d]">{jurisdictionData.length}</div>
              <div className="text-sm text-[#6b675f]">States & Territories</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-[#3d3d3d]">{totalCounties.toLocaleString()}</div>
              <div className="text-sm text-[#6b675f]">Counties Covered</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-[#3d3d3d]">50+</div>
              <div className="text-sm text-[#6b675f]">Data Points Per County</div>
            </div>
          </div>
        </div>
      </section>

      {/* Region Filter */}
      <section className="bg-[#f0eeeb] border-b border-[#e5e5e5] py-4">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-[#6b675f] mr-2">Filter by region:</span>
            <button
              onClick={() => setActiveRegion(null)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeRegion === null
                  ? "bg-[#3d3d3d] text-white"
                  : "bg-white text-[#6b675f] hover:bg-[#e5e5e5] border border-[#d0d0d0]"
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
                    ? "bg-[#3d3d3d] text-white"
                    : "bg-white text-[#6b675f] hover:bg-[#e5e5e5] border border-[#d0d0d0]"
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
              <MapPin className="w-12 h-12 text-[#d0d0d0] mx-auto mb-4" />
              <h3 className="text-lg font-medium text-[#3d3d3d] mb-2">No states found</h3>
              <p className="text-[#6b675f]">Try adjusting your search or filter criteria.</p>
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
      <section className="bg-white border-t border-[#e5e5e5] py-16">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-2xl font-bold text-[#3d3d3d] text-center mb-12">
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
      <footer className="bg-[#2d2d2d] text-[#a0a0a0] py-8">
        <div className="max-w-7xl mx-auto px-6 text-center text-sm">
          <p>Probate Research Database</p>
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
      className="group bg-white rounded-xl border border-[#e5e5e5] p-5 hover:border-[#a99fe3] hover:shadow-md transition-all"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#f0eeeb] rounded-lg flex items-center justify-center text-sm font-bold text-[#6b675f] group-hover:bg-[#a99fe3]/10 group-hover:text-[#7c6fc4] transition-colors">
            {stateAbbr}
          </div>
          <div>
            <h3 className="font-semibold text-[#3d3d3d] group-hover:text-[#7c6fc4] transition-colors">
              {stateName}
            </h3>
            <p className="text-xs text-[#9b9b9b]">
              {countyCount} {countyCount === 1 ? "county" : "counties"}
            </p>
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-[#d0d0d0] group-hover:text-[#7c6fc4] transition-colors" />
      </div>
      {state.smallEstateThreshold && (
        <div className="text-xs text-[#6b675f] bg-[#f8f7f5] rounded-lg px-3 py-2">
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
      <div className="w-14 h-14 bg-[#f0eeeb] rounded-2xl flex items-center justify-center mx-auto mb-4 text-[#6b675f]">
        {icon}
      </div>
      <h3 className="font-semibold text-[#3d3d3d] mb-2">{title}</h3>
      <p className="text-sm text-[#6b675f] leading-relaxed">{description}</p>
    </div>
  )
}
