"use client"

import { MapPin, CalendarDays } from "lucide-react"
import * as ScrollArea from "@radix-ui/react-scroll-area"
import { slugToDisplayName, stateSlugToAbbr } from "@/lib/jurisdictionUtils"
import { QuickReferenceCard } from "./cards/QuickReferenceCard"
import { OverviewCard } from "./cards/OverviewCard"
import { FeesCard } from "./cards/FeesCard"
import { TimelinesCard } from "./cards/TimelinesCard"
import { CourthouseCard } from "./cards/CourthouseCard"
import { FilingStepsCard } from "./cards/FilingStepsCard"
import { FormsCard } from "./cards/FormsCard"
import { FAQsCard } from "./cards/FAQsCard"
import { LocalRequirementsCard } from "./cards/LocalRequirementsCard"
import { ResourcesCard } from "./cards/ResourcesCard"
import { FeedbackButton } from "@/components/feedback/FeedbackButton"
import { FeedbackCardWrapper } from "@/components/feedback/FeedbackCardWrapper"
import type { JurisdictionState, JurisdictionCounty } from "@/types/jurisdiction"

type Props = {
  jurisdictionData: JurisdictionState[]
  selectedState: JurisdictionState | undefined
  selectedCounty: JurisdictionCounty | undefined
}

export function CountyDetailPanel({ selectedState, selectedCounty }: Props) {
  if (!selectedCounty || !selectedState) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
        <MapPin size={40} className="mb-4" />
        <p className="text-sm">Select a county to view probate details</p>
      </div>
    )
  }

  const abbr = stateSlugToAbbr(selectedState.slug)
  const hasFees = (selectedCounty.fees?.length ?? 0) > 0
  const hasTimelines = (selectedCounty.estimatedTimelines?.length ?? 0) > 0

  const entitySlug = `${selectedState.slug}/${selectedCounty.slug}`
  const entityLabel = `${slugToDisplayName(selectedCounty.slug)}${
    abbr ? `, ${abbr}` : `, ${slugToDisplayName(selectedState.slug)}`
  }`

  const hasLocalReq =
    Boolean(selectedCounty.localRequirements) ||
    Boolean(selectedCounty.paymentMethods) ||
    Boolean(selectedCounty.publicationNewspaper)

  return (
    <ScrollArea.Root className="h-full">
      <ScrollArea.Viewport className="h-full w-full">
        {/* Header */}
        <div className="p-6 pb-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-foreground">
                {slugToDisplayName(selectedCounty.slug)}
              </h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                {slugToDisplayName(selectedState.slug)}
                {abbr ? ` · ${abbr}` : ""}
              </p>
            </div>
            <div className="flex flex-col items-end gap-2 shrink-0 mt-1">
              {selectedCounty.lastUpdated && (
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <CalendarDays size={12} />
                  <span>Updated {selectedCounty.lastUpdated}</span>
                </div>
              )}
              <FeedbackButton
                entityType="jurisdiction"
                entitySlug={entitySlug}
                entityLabel={entityLabel}
                variant="entity"
              />
            </div>
          </div>
          <hr className="border-border mt-4" />
        </div>

        {/* Cards */}
        <div className="px-6 pb-6 flex flex-col gap-4">
          {selectedState.quickReference && (
            <FeedbackCardWrapper
              entityType="jurisdiction"
              entitySlug={entitySlug}
              entityLabel={entityLabel}
              fieldPath="quickReference"
              fieldLabel="Quick reference"
            >
              <QuickReferenceCard state={selectedState} />
            </FeedbackCardWrapper>
          )}

          {selectedCounty.overview && (
            <FeedbackCardWrapper
              entityType="jurisdiction"
              entitySlug={entitySlug}
              entityLabel={entityLabel}
              fieldPath="overview"
              fieldLabel="Overview"
            >
              <OverviewCard overview={selectedCounty.overview} />
            </FeedbackCardWrapper>
          )}

          {hasFees && (
            <FeedbackCardWrapper
              entityType="jurisdiction"
              entitySlug={entitySlug}
              entityLabel={entityLabel}
              fieldPath="fees"
              fieldLabel="Fees"
            >
              <FeesCard fees={selectedCounty.fees!} />
            </FeedbackCardWrapper>
          )}

          {hasTimelines && (
            <FeedbackCardWrapper
              entityType="jurisdiction"
              entitySlug={entitySlug}
              entityLabel={entityLabel}
              fieldPath="estimatedTimelines"
              fieldLabel="Timelines"
            >
              <TimelinesCard timelines={selectedCounty.estimatedTimelines!} />
            </FeedbackCardWrapper>
          )}

          <FeedbackCardWrapper
            entityType="jurisdiction"
            entitySlug={entitySlug}
            entityLabel={entityLabel}
            fieldPath="courthouse"
            fieldLabel="Courthouse"
          >
            <CourthouseCard county={selectedCounty} />
          </FeedbackCardWrapper>

          {(selectedCounty.filingSteps?.length ?? 0) > 0 && (
            <FeedbackCardWrapper
              entityType="jurisdiction"
              entitySlug={entitySlug}
              entityLabel={entityLabel}
              fieldPath="filingSteps"
              fieldLabel="Filing steps"
            >
              <FilingStepsCard steps={selectedCounty.filingSteps!} />
            </FeedbackCardWrapper>
          )}

          {hasLocalReq && (
            <FeedbackCardWrapper
              entityType="jurisdiction"
              entitySlug={entitySlug}
              entityLabel={entityLabel}
              fieldPath="localRequirements"
              fieldLabel="Local requirements"
            >
              <LocalRequirementsCard
                localRequirements={selectedCounty.localRequirements ?? null}
                paymentMethods={selectedCounty.paymentMethods ?? null}
                publicationNewspaper={selectedCounty.publicationNewspaper ?? null}
              />
            </FeedbackCardWrapper>
          )}

          {(selectedCounty.forms?.length ?? 0) > 0 && (
            <FeedbackCardWrapper
              entityType="jurisdiction"
              entitySlug={entitySlug}
              entityLabel={entityLabel}
              fieldPath="forms"
              fieldLabel="Forms"
            >
              <FormsCard forms={selectedCounty.forms!} />
            </FeedbackCardWrapper>
          )}

          {selectedCounty.faqs.length > 0 && (
            <FeedbackCardWrapper
              entityType="jurisdiction"
              entitySlug={entitySlug}
              entityLabel={entityLabel}
              fieldPath="faqs"
              fieldLabel="FAQs"
            >
              <FAQsCard faqs={selectedCounty.faqs} />
            </FeedbackCardWrapper>
          )}

          {selectedCounty.resources.length > 0 && (
            <FeedbackCardWrapper
              entityType="jurisdiction"
              entitySlug={entitySlug}
              entityLabel={entityLabel}
              fieldPath="resources"
              fieldLabel="Resources"
            >
              <ResourcesCard resources={selectedCounty.resources} />
            </FeedbackCardWrapper>
          )}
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
