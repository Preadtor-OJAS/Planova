import React from "react"
import planovaLogo from "../../assets/planova-logo.png"
import planovaLogoDark from "../../assets/planova-logo-dark.png"
import planovaIcon from "../../assets/planova-icon.png"
import { cn } from "../../utils/cn"

const FULL_HEIGHTS = {
  sm: "h-7",
  md: "h-8",
  lg: "h-10",
}

const ICON_SIZES = {
  sm: "h-8 w-8",
  md: "h-9 w-9",
  lg: "h-11 w-11",
}

const BrandLogo = ({ variant = "full", size = "md", className }) => {
  if (variant === "icon") {
    return (
      <img
        src={planovaIcon}
        alt="Planova"
        className={cn(
          "object-contain select-none shrink-0",
          ICON_SIZES[size] || ICON_SIZES.md,
          className
        )}
      />
    )
  }

  const heightClass = FULL_HEIGHTS[size] || FULL_HEIGHTS.md

  return (
    <div className={cn("inline-flex items-center select-none shrink-0", className)}>
      <img
        src={planovaLogo}
        alt="Planova"
        className={cn("w-auto object-contain block dark:hidden", heightClass)}
      />
      <img
        src={planovaLogoDark}
        alt="Planova"
        className={cn("w-auto object-contain hidden dark:block", heightClass)}
      />
    </div>
  )
}

export default BrandLogo
