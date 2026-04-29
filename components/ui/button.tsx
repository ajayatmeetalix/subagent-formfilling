import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

/**
 * Alix Button.
 *
 * Primary CTAs are pill-shaped (radius: 100px) — a deliberately friendly
 * counterpoint to the otherwise serious display serif. Hover brightens
 * the surface (`filter: brightness(0.9)`) instead of swapping color.
 *
 * - `default` (primary): navy fill, white text, pill shape.
 * - `secondary`: outlined navy on white, pill shape — the "second action".
 * - `outline`: hairline tan border, used for tertiary affordances.
 * - `destructive`: warm coral-red fill, pill shape.
 * - `ghost` / `link`: low-emphasis chrome.
 *
 * NEVER style accent colors (coral-soft, lavender, pine, …) as button
 * fills — those are reserved for data viz, status pips, and avatars.
 */
const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0",
    "font-sans font-semibold text-sm tracking-[-0.002em]",
    "transition-[filter,background-color,border-color,color] duration-200 ease-in-out",
    "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40 focus-visible:ring-offset-0",
    "disabled:pointer-events-none disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    "aria-invalid:ring-destructive/30 aria-invalid:border-destructive",
    "hover:brightness-90", // signature hover — never a color swap
  ].join(" "),
  {
    variants: {
      variant: {
        // Primary — pill, navy.
        default:
          "rounded-pill bg-primary text-primary-foreground shadow-button",
        // Secondary — outlined navy on white, pill.
        secondary:
          "rounded-pill border border-primary bg-background text-primary",
        // Outline — hairline tan border, the quietest affordance with shape.
        outline:
          "rounded-md border border-border bg-background text-foreground",
        // Destructive — warm coral-red, pill.
        destructive:
          "rounded-pill bg-destructive text-destructive-foreground shadow-button",
        // Ghost — no chrome at rest; warm tan wash on hover.
        ghost:
          "rounded-md text-foreground hover:bg-pearl-100 hover:brightness-100",
        // Link — pure text affordance; brand blue, underline on hover.
        link: "rounded-none text-blue underline-offset-4 hover:underline hover:brightness-100",
      },
      size: {
        // Primary CTAs run tall (48px) per the system. Generous padding.
        default: "h-12 px-6 py-3 has-[>svg]:px-5",
        sm: "h-9 px-4 text-sm has-[>svg]:px-3",
        lg: "h-14 px-8 text-base has-[>svg]:px-7",
        icon: "size-12",
        "icon-sm": "size-9",
        "icon-lg": "size-14",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
