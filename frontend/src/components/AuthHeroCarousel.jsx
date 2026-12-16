import React, { useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import slide1Img from "../assets/planova-slide-1.webp"
import slide2Img from "../assets/planova-slide-2.webp"
import slide3Img from "../assets/planova-slide-3.webp"

const SLIDES = [
  {
    id: 0,
    titlePrefix: "Plan. Organize.",
    titleHighlight: "Achieve.",
    description:
      "Organize your tasks, manage deadlines, and collaborate effortlessly.",
    image: slide1Img,
    alt: "Planova Kanban board, task overview, and upcoming deadlines preview",
  },
  {
    id: 1,
    titlePrefix: "Work smarter with",
    titleHighlight: "AI.",
    description:
      "Turn complex tasks into simple, actionable steps with your AI assistant.",
    image: slide2Img,
    alt: "Planova AI Task Guide with step-by-step breakdown preview",
  },
  {
    id: 2,
    titlePrefix: "Turn progress into",
    titleHighlight: "success.",
    description:
      "Visualize your productivity, track milestones, and achieve your goals.",
    image: slide3Img,
    alt: "Planova productivity overview, weekly charts, and milestones preview",
  },
]

const AUTOPLAY_MS = 5000

const AuthHeroCarousel = () => {
  const [activeIndex, setActiveIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const [isPaused, setIsPaused] = useState(false)

  useEffect(() => {
    SLIDES.forEach((s) => {
      const img = new Image()
      img.src = s.image
    })
  }, [])

  useEffect(() => {
    if (isPaused) return
    const timer = setInterval(() => {
      setDirection(1)
      setActiveIndex((prev) => (prev + 1) % SLIDES.length)
    }, AUTOPLAY_MS)

    return () => clearInterval(timer)
  }, [isPaused, activeIndex])

  const goToSlide = (index) => {
    if (index === activeIndex) return
    setDirection(index > activeIndex ? 1 : -1)
    setActiveIndex(index)
  }

  const current = SLIDES[activeIndex]

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative h-full w-full flex flex-col items-center justify-between px-10 xl:px-14 py-10 overflow-hidden bg-gradient-to-br from-[#F5F3FF] via-[#EEF2FF] to-[#E0E7FF] dark:from-[#131B2E] dark:via-[#171E38] dark:to-[#1E1B4B] select-none"
    >
      {/* Subtle decorative glow */}
      <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#8B5CF6]/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-[#6366F1]/15 blur-3xl" />

      {/* Top HTML Slide Text + Center Illustration */}
      <div className="relative z-10 w-full max-w-2xl flex-1 flex flex-col items-center justify-center">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={current.id}
            custom={direction}
            initial={{ opacity: 0, x: direction * 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -18 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="w-full flex flex-col items-center text-center"
          >
            {/* Actual HTML Heading & Description */}
            <div className="max-w-lg mb-7">
              <h2 className="text-2xl xl:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-tight">
                {current.titlePrefix}{" "}
                <span className="text-[#6366F1] dark:text-[#8B5CF6]">
                  {current.titleHighlight}
                </span>
              </h2>
              <p className="text-sm xl:text-base text-slate-600 dark:text-slate-300 mt-2.5 leading-relaxed">
                {current.description}
              </p>
            </div>

            {/* Aspect-ratio-preserving high-res WebP illustration */}
            <div className="w-full flex items-center justify-center">
              <img
                src={current.image}
                alt={current.alt}
                className="w-full max-w-[600px] h-auto max-h-[380px] object-contain rounded-2xl shadow-lg shadow-indigo-950/10"
              />
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Center Navigation Dots */}
      <div
        className="relative z-10 flex items-center justify-center gap-2.5 pt-4"
        role="tablist"
        aria-label="Feature slides"
      >
        {SLIDES.map((slide, idx) => {
          const active = idx === activeIndex
          return (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={`Go to slide ${idx + 1}: ${slide.titlePrefix} ${slide.titleHighlight}`}
              onClick={() => goToSlide(idx)}
              className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                active
                  ? "w-8 bg-[#6366F1]"
                  : "w-2.5 bg-[#6366F1]/25 hover:bg-[#6366F1]/50 dark:bg-slate-600 dark:hover:bg-slate-400"
              }`}
            />
          )
        })}
      </div>
    </div>
  )
}

export default AuthHeroCarousel
