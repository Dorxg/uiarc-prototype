'use client'

// GlassTooltip — a short hint on hover and keyboard focus, drawn as a small card of liquid glass.
// The trigger keeps its own look; the hint is plain text (a tooltip can't hold links or buttons).
//
//   <GlassTooltip>
//     <GlassTooltipTrigger className="…">Share</GlassTooltipTrigger>
//     <GlassTooltipContent>Anyone with the link can view</GlassTooltipContent>
//   </GlassTooltip>
//
// Built on UI SDK's tooltip (@ui-sdk/react/tooltip): positioning, flipping and the ARIA wiring.

import type { ComponentProps, ReactNode } from 'react'
import { Tooltip, TooltipContent, TooltipTrigger } from '@ui-sdk/react/tooltip'

import { GlassCard } from './glass-card'

export type GlassTooltipProps = ComponentProps<typeof Tooltip>

// UI SDK waits 600 ms by default; 150 ms opens promptly and still ignores a pointer just passing over.
export function GlassTooltip({ delay = 150, closeDelay = 0, ...rest }: GlassTooltipProps) {
  return <Tooltip delay={delay} closeDelay={closeDelay} {...rest} />
}
export const GlassTooltipTrigger = TooltipTrigger

export type GlassTooltipContentProps = ComponentProps<typeof TooltipContent> & {
  children?: ReactNode
  /** Classes for the glass card inside the tooltip (width, padding, text size). */
  cardClassName?: string
}

// Enters and leaves with a short fade and scale from its anchor (UI SDK's starting / ending style).
const MOTION =
  'origin-(--transform-origin) transition-[opacity,scale] duration-200 ease-out motion-reduce:transition-none data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0'

export function GlassTooltipContent({ children, cardClassName = '', className = '', side = 'top', sideOffset = 8, ...rest }: GlassTooltipContentProps) {
  return (
    <TooltipContent side={side} sideOffset={sideOffset} className={`${MOTION} ${className}`} {...rest}>
      <GlassCard tint={0.55} blur={6} className={`max-w-[264px] rounded-[24px] px-3.5 py-2.5 text-xs leading-relaxed ${cardClassName}`}>
        {children}
      </GlassCard>
    </TooltipContent>
  )
}
