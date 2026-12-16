import React from "react"
import BrandLogo from "./BrandLogo"

const PlanovaLogo = ({ collapsed = false, size = "md", className }) => (
  <BrandLogo
    variant={collapsed ? "icon" : "full"}
    size={size}
    className={className}
  />
)

export default PlanovaLogo
