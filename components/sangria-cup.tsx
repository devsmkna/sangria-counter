"use client"

import { useEffect, useRef, useState } from "react"

interface SangriaCupProps {
  count: number
  isAnimating: boolean
}

export function SangriaCup({ count, isAnimating }: SangriaCupProps) {
  const [liquidLevel, setLiquidLevel] = useState(0)
  const [showSplash, setShowSplash] = useState(false)
  const prevCountRef = useRef(count)

  // Calculate target fill level (0-100%), 10 cups = 100%
  const targetLevel = Math.min(count * 10, 100)

  // Animate liquid fill when count changes
  useEffect(() => {
    if (count > prevCountRef.current) {
      // Adding a drink - show splash and animate fill
      setShowSplash(true)
      const splashTimer = setTimeout(() => setShowSplash(false), 600)
      
      // Smooth fill animation
      const startLevel = liquidLevel
      const diff = targetLevel - startLevel
      let frame = 0
      const totalFrames = 30
      
      const animate = () => {
        frame++
        const progress = frame / totalFrames
        const eased = 1 - Math.pow(1 - progress, 3) // ease out cubic
        setLiquidLevel(startLevel + diff * eased)
        
        if (frame < totalFrames) {
          requestAnimationFrame(animate)
        }
      }
      animate()
      
      prevCountRef.current = count
      return () => clearTimeout(splashTimer)
    } else if (count < prevCountRef.current) {
      // Removing a drink - just set level
      setLiquidLevel(targetLevel)
      prevCountRef.current = count
    } else if (count === 0 && liquidLevel !== 0) {
      setLiquidLevel(0)
    }
  }, [count, targetLevel, liquidLevel])

  // Initialize liquid level on mount
  useEffect(() => {
    setLiquidLevel(targetLevel)
  }, [])

  // Liquid height calculation (glass interior is roughly 130 units tall)
  const liquidHeight = (liquidLevel / 100) * 130
  const liquidTop = 205 - liquidHeight

  return (
    <div className="relative w-56 h-72 sm:w-64 sm:h-80">
      <svg
        viewBox="0 0 200 260"
        className={`w-full h-full transition-transform duration-300 ${
          isAnimating ? "scale-105" : "scale-100"
        }`}
      >
        <defs>
          {/* Sangria gradient - deep wine red */}
          <linearGradient id="sangria-fill" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#8B1E3F" />
            <stop offset="50%" stopColor="#6B1530" />
            <stop offset="100%" stopColor="#4A0F22" />
          </linearGradient>

          {/* Glass gradient */}
          <linearGradient id="glass-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.15)" />
            <stop offset="50%" stopColor="rgba(255,255,255,0.05)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.12)" />
          </linearGradient>

          {/* Clip path for liquid inside glass bowl */}
          <clipPath id="glass-interior">
            <path d="M 50 70 Q 45 140 58 195 Q 70 210 100 210 Q 130 210 142 195 Q 155 140 150 70 Z" />
          </clipPath>

          {/* Wave pattern for liquid surface */}
          <pattern id="wave-pattern" x="0" y="0" width="40" height="10" patternUnits="userSpaceOnUse">
            <path
              d="M 0 5 Q 10 0, 20 5 T 40 5"
              fill="none"
              stroke="rgba(255,255,255,0.15)"
              strokeWidth="2"
            />
          </pattern>
        </defs>

        {/* Stem */}
        <rect x="92" y="212" width="16" height="28" rx="2" fill="rgba(255,255,255,0.2)" />
        
        {/* Base */}
        <ellipse cx="100" cy="245" rx="35" ry="8" fill="rgba(255,255,255,0.15)" />
        <ellipse cx="100" cy="243" rx="32" ry="6" fill="rgba(255,255,255,0.1)" />

        {/* Glass bowl outline */}
        <path
          d="M 45 65 Q 38 140 55 200 Q 65 218 100 218 Q 135 218 145 200 Q 162 140 155 65 Z"
          fill="url(#glass-gradient)"
          stroke="rgba(255,255,255,0.25)"
          strokeWidth="2"
        />

        {/* Liquid with wavy surface */}
        {count > 0 && (
          <g clipPath="url(#glass-interior)">
            {/* Main liquid body */}
            <rect
              x="45"
              y={liquidTop}
              width="110"
              height={liquidHeight + 20}
              fill="url(#sangria-fill)"
            />
            
            {/* Wavy surface */}
            <path
              d={`M 48 ${liquidTop} 
                  Q 60 ${liquidTop - 4}, 75 ${liquidTop} 
                  T 100 ${liquidTop} 
                  T 125 ${liquidTop}
                  T 152 ${liquidTop}
                  L 152 ${liquidTop + 12}
                  Q 140 ${liquidTop + 8}, 125 ${liquidTop + 12}
                  T 100 ${liquidTop + 12}
                  T 75 ${liquidTop + 12}
                  T 48 ${liquidTop + 12}
                  Z`}
              fill="#9B2348"
            />

            {/* Surface highlight */}
            <ellipse
              cx="100"
              cy={liquidTop + 3}
              rx="45"
              ry="5"
              fill="rgba(255,255,255,0.08)"
            />

            {/* Ice cubes */}
            {liquidLevel >= 15 && (
              <g>
                <rect x="65" y={Math.max(liquidTop + 15, 90)} width="14" height="12" rx="2" fill="rgba(255,255,255,0.3)" transform="rotate(-8 72 96)" />
                <rect x="67" y={Math.max(liquidTop + 17, 92)} width="10" height="8" rx="1" fill="rgba(255,255,255,0.15)" transform="rotate(-8 72 96)" />
              </g>
            )}
            {liquidLevel >= 30 && (
              <g>
                <rect x="115" y={Math.max(liquidTop + 25, 100)} width="12" height="10" rx="2" fill="rgba(255,255,255,0.25)" transform="rotate(12 121 105)" />
              </g>
            )}

            {/* Orange slice */}
            {liquidLevel >= 20 && (
              <g transform={`translate(78, ${Math.max(liquidTop + 8, 85)}) rotate(-15)`}>
                <ellipse cx="0" cy="0" rx="16" ry="8" fill="#E67E22" />
                <ellipse cx="0" cy="0" rx="12" ry="6" fill="#F39C12" />
                <path d="M -8 0 L 0 -4 L 8 0 L 0 4 Z" fill="#E67E22" opacity="0.6" />
              </g>
            )}

            {/* Grapes */}
            {liquidLevel >= 40 && (
              <g>
                <circle cx="95" cy={Math.max(liquidTop + 45, 130)} r="7" fill="#4A0E4E" />
                <circle cx="105" cy={Math.max(liquidTop + 50, 135)} r="6" fill="#5C1158" />
                <circle cx="88" cy={Math.max(liquidTop + 55, 140)} r="5" fill="#3D0B40" />
                <circle cx="97" cy={Math.max(liquidTop + 60, 145)} r="6" fill="#4A0E4E" />
                {/* Grape highlights */}
                <circle cx="93" cy={Math.max(liquidTop + 43, 128)} r="2" fill="rgba(255,255,255,0.2)" />
                <circle cx="103" cy={Math.max(liquidTop + 48, 133)} r="1.5" fill="rgba(255,255,255,0.2)" />
              </g>
            )}

            {/* Another orange piece */}
            {liquidLevel >= 60 && (
              <g transform={`translate(118, ${Math.max(liquidTop + 35, 115)}) rotate(20)`}>
                <path d="M -10 0 Q -10 -6 0 -6 Q 10 -6 10 0 Q 10 6 0 6 Q -10 6 -10 0" fill="#D35400" />
                <path d="M -6 0 Q -6 -3 0 -3 Q 6 -3 6 0 Q 6 3 0 3 Q -6 3 -6 0" fill="#E67E22" />
              </g>
            )}
          </g>
        )}

        {/* Glass shine left */}
        <path
          d="M 52 75 Q 50 120 55 175 L 60 175 Q 55 120 57 75 Z"
          fill="rgba(255,255,255,0.2)"
        />

        {/* Glass shine right */}
        <path
          d="M 145 80 Q 147 115 143 160 L 140 160 Q 144 115 142 80 Z"
          fill="rgba(255,255,255,0.08)"
        />

        {/* Rim */}
        <ellipse cx="100" cy="65" rx="55" ry="12" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="4" />
        <ellipse cx="100" cy="65" rx="52" ry="10" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />

        {/* Splash effect when adding */}
        {showSplash && (
          <g className="animate-[splash-out_0.6s_ease-out_forwards]">
            <circle cx="75" cy={liquidTop - 5} r="4" fill="#8B1E3F" />
            <circle cx="100" cy={liquidTop - 10} r="5" fill="#9B2348" />
            <circle cx="125" cy={liquidTop - 5} r="3" fill="#8B1E3F" />
            <circle cx="85" cy={liquidTop - 15} r="3" fill="#6B1530" />
            <circle cx="115" cy={liquidTop - 12} r="4" fill="#9B2348" />
          </g>
        )}

        {/* Empty state */}
        {count === 0 && (
          <text
            x="100"
            y="140"
            textAnchor="middle"
            fill="rgba(255,255,255,0.3)"
            fontSize="12"
            fontWeight="500"
          >
            Tap + to add
          </text>
        )}
      </svg>

    </div>
  )
}
