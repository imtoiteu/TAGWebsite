import type { SVGProps } from 'react'

/**
 * Icons.
 *
 * Hand-drawn on a 24×24 grid with a 1.5 stroke so they sit at the same optical
 * weight as Be Vietnam Pro's medium. Deliberately NOT emoji, and deliberately
 * not a whole icon library — a handful of consistent marks beats 1,500
 * inconsistent ones plus a dependency.
 *
 * All are decorative: they are rendered alongside a text label and marked
 * `aria-hidden`, so they carry no accessible name of their own.
 */

type IconProps = SVGProps<SVGSVGElement>

function Icon({ children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  )
}

/** Programs: language / speech. */
export function LanguageIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M3 5h11" />
      <path d="M8.5 3v2" />
      <path d="M11.5 5c0 3.6-2.6 7.2-6.5 9" />
      <path d="M6 10.5c1.2 2.2 3.1 3.8 5.5 4.5" />
      <path d="M13 21l4-10 4 10" />
      <path d="M14.4 17.5h5.2" />
    </Icon>
  )
}

/** Exam preparation: certificate. */
export function CertificateIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="3" y="4" width="18" height="12" rx="1.5" />
      <path d="M7 8.5h6" />
      <path d="M7 11.5h4" />
      <path d="M15.5 16v5l2-1.4 2 1.4v-5" />
    </Icon>
  )
}

/** Corporate training: building. */
export function BuildingIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M3 21h18" />
      <path d="M5 21V6a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v15" />
      <path d="M14 21V10h4a1 1 0 0 1 1 1v10" />
      <path d="M8 9h3M8 13h3M8 17h3" />
    </Icon>
  )
}

/** Learning skills: compass. */
export function CompassIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M15.5 8.5l-2 5-5 2 2-5z" />
    </Icon>
  )
}

/** Online learning: screen. */
export function ScreenIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="2.5" y="4" width="19" height="13" rx="1.5" />
      <path d="M9 21h6" />
      <path d="M12 17v4" />
      <path d="M10.5 8.5l3.5 2-3.5 2z" />
    </Icon>
  )
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 12h15" />
      <path d="M13.5 6.5L19 12l-5.5 5.5" />
    </Icon>
  )
}

export function CheckIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4.5 12.5l5 5 10-11" />
    </Icon>
  )
}

export function PhoneIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M6.5 3.5h3l1.5 4-2 1.5a12 12 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7 2 2 0 0 1 6.5 3.5z" />
    </Icon>
  )
}

export function MailIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="2.5" y="5" width="19" height="14" rx="1.5" />
      <path d="M3 6.5l9 6 9-6" />
    </Icon>
  )
}

export function PinIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </Icon>
  )
}

export function ClockIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5.5l3.5 2" />
    </Icon>
  )
}

export function UsersIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
      <path d="M16 5.2a3.5 3.5 0 0 1 0 5.6" />
      <path d="M17.5 14.5a6.5 6.5 0 0 1 4 5.5" />
    </Icon>
  )
}

export function CalendarIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="3.5" y="5" width="17" height="15" rx="1.5" />
      <path d="M3.5 9.5h17" />
      <path d="M8 3v4M16 3v4" />
    </Icon>
  )
}

export function LevelIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 20V14" />
      <path d="M10 20V9" />
      <path d="M16 20V4" />
      <path d="M2 20h20" />
    </Icon>
  )
}

export function WalletIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M3.5 7.5A2 2 0 0 1 5.5 5.5H18a1 1 0 0 1 1 1v1.5" />
      <rect x="3.5" y="7.5" width="17" height="11" rx="1.5" />
      <circle cx="16" cy="13" r="1.2" />
    </Icon>
  )
}

export function MenuIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </Icon>
  )
}

export function CloseIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M6 6l12 12M18 6L6 18" />
    </Icon>
  )
}

export function GlobeIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3.5 9.5h17M3.5 14.5h17" />
      <path d="M12 3a15 15 0 0 1 0 18a15 15 0 0 1 0-18z" />
    </Icon>
  )
}

export function AlertIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5" />
      <path d="M12 16h.01" />
    </Icon>
  )
}

/** Educational Development: stacked layers, suggesting things built up over time. */
export function LayersIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 3l8.5 4.5L12 12 3.5 7.5z" />
      <path d="M3.5 12L12 16.5 20.5 12" />
      <path d="M3.5 16.5L12 21l8.5-4.5" />
    </Icon>
  )
}

/**
 * Maps an Area's or Program's `icon` key to a component.
 *
 * Shared between both entities: an icon is an icon, and keeping one registry
 * avoids two lists drifting apart. Add a key here before referencing it from
 * content — an unknown key falls back to the language mark.
 */
export const programIcons = {
  language: LanguageIcon,
  certificate: CertificateIcon,
  building: BuildingIcon,
  compass: CompassIcon,
  screen: ScreenIcon,
  globe: GlobeIcon,
  layers: LayersIcon,
} as const

export type ProgramIconKey = keyof typeof programIcons
