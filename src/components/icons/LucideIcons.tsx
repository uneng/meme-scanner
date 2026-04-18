import React from 'react';

interface IconProps {
  children?: React.ReactNode;
  className?: string;
}

const baseProps = {
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  strokeWidth: 2,
  viewBox: '0 0 24 24',
};

const Icon: React.FC<IconProps> = ({ children, className = 'w-5 h-5' }) => (
  <svg aria-hidden="true" className={className} {...baseProps}>
    {children}
  </svg>
);

interface SpecificIconProps {
  className?: string;
}

export const CopyIcon: React.FC<SpecificIconProps> = ({ className }) => (
  <Icon className={className}>
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </Icon>
);

export const CheckIcon: React.FC<SpecificIconProps> = ({ className }) => (
  <Icon className={className}>
    <path d="M20 6 9 17l-5-5" />
  </Icon>
);

export const XIcon: React.FC<SpecificIconProps> = ({ className }) => (
  <Icon className={className}>
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </Icon>
);

export const RefreshCwIcon: React.FC<SpecificIconProps> = ({ className }) => (
  <Icon className={className}>
    <path d="M3 12a9 9 0 0 1 15.55-6.36L21 8" />
    <path d="M21 3v5h-5" />
    <path d="M21 12a9 9 0 0 1-15.55 6.36L3 16" />
    <path d="M8 16H3v5" />
  </Icon>
);

export const SettingsIcon: React.FC<SpecificIconProps> = ({ className }) => (
  <Icon className={className}>
    <path d="M12.22 2h-.44a2 2 0 0 0-2 1.72l-.12.81a2 2 0 0 1-1.51 1.63l-.78.18a2 2 0 0 1-1.95-.56l-.58-.58a2 2 0 0 0-2.82 0l-.31.31a2 2 0 0 0 0 2.82l.58.58a2 2 0 0 1 .56 1.95l-.18.78a2 2 0 0 1-1.63 1.51l-.81.12a2 2 0 0 0-1.72 2v.44a2 2 0 0 0 1.72 2l.81.12a2 2 0 0 1 1.63 1.51l.18.78a2 2 0 0 1-.56 1.95l-.58.58a2 2 0 0 0 0 2.82l.31.31a2 2 0 0 0 2.82 0l.58-.58a2 2 0 0 1 1.95-.56l.78.18a2 2 0 0 1 1.51 1.63l.12.81a2 2 0 0 0 2 1.72h.44a2 2 0 0 0 2-1.72l.12-.81a2 2 0 0 1 1.51-1.63l.78-.18a2 2 0 0 1 1.95.56l.58.58a2 2 0 0 0 2.82 0l.31-.31a2 2 0 0 0 0-2.82l-.58-.58a2 2 0 0 1-.56-1.95l.18-.78a2 2 0 0 1 1.63-1.51l.81-.12a2 2 0 0 0 1.72-2v-.44a2 2 0 0 0-1.72-2l-.81-.12a2 2 0 0 1-1.63-1.51l-.18-.78a2 2 0 0 1 .56-1.95l.58-.58a2 2 0 0 0 0-2.82l-.31-.31a2 2 0 0 0-2.82 0l-.58.58a2 2 0 0 1-1.95.56l-.78-.18a2 2 0 0 1-1.51-1.63l-.12-.81a2 2 0 0 0-2-1.72z" />
    <circle cx="12" cy="12" r="3" />
  </Icon>
);

export const ExternalLinkIcon: React.FC<SpecificIconProps> = ({ className }) => (
  <Icon className={className}>
    <path d="M15 3h6v6" />
    <path d="M10 14 21 3" />
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
  </Icon>
);

export const ChevronUpIcon: React.FC<SpecificIconProps> = ({ className }) => (
  <Icon className={className}>
    <path d="m18 15-6-6-6 6" />
  </Icon>
);

export const ChevronDownIcon: React.FC<SpecificIconProps> = ({ className }) => (
  <Icon className={className}>
    <path d="m6 9 6 6 6-6" />
  </Icon>
);

export const ChevronRightIcon: React.FC<SpecificIconProps> = ({ className }) => (
  <Icon className={className}>
    <path d="m9 18 6-6-6-6" />
  </Icon>
);

export const ArrowUpDownIcon: React.FC<SpecificIconProps> = ({ className }) => (
  <Icon className={className}>
    <path d="m12 5-3 3" />
    <path d="m12 5 3 3" />
    <path d="M12 19V5" />
    <path d="m12 19-3-3" />
    <path d="m12 19 3-3" />
  </Icon>
);

interface StarIconProps extends SpecificIconProps {
  fill?: string;
}

export const StarIcon: React.FC<StarIconProps> = ({ className, fill = 'none' }) => (
  <Icon className={className}>
    <polygon
      points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
      fill={fill === 'currentColor' ? 'currentColor' : fill}
    />
  </Icon>
);
export const ShieldCheckIcon: React.FC<SpecificIconProps> = ({ className }) => (
  <Icon className={className}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
    <path d="m9 12 2 2 4-4" />
  </Icon>
);

export const ShieldAlertIcon: React.FC<SpecificIconProps> = ({ className }) => (
  <Icon className={className}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
    <path d="M12 8v4" />
    <path d="M12 16h.01" />
  </Icon>
);

export const ShieldXIcon: React.FC<SpecificIconProps> = ({ className }) => (
  <Icon className={className}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
    <path d="m14.5 9-5 5" />
    <path d="m9.5 9 5 5" />
  </Icon>
);

export const ShieldX = ShieldXIcon;

export const InfoIcon: React.FC<SpecificIconProps> = ({ className }) => (
  <Icon className={className}>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 16v-4" />
    <path d="M12 8h.01" />
  </Icon>
);

export const TwitterIcon: React.FC<SpecificIconProps> = ({ className }) => (
  <Icon className={className}>
    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
  </Icon>
);

export const TelegramIcon: React.FC<SpecificIconProps> = ({ className }) => (
  <Icon className={className}>
    <path d="m15 10-4 4 6 6 4-16-18 7 4 2 2 6 3-4" />
  </Icon>
);

export const Layers2Icon: React.FC<SpecificIconProps> = ({ className }) => (
  <Icon className={className}>
    <path d="m16.02 12 5.48 3.13a2 2 0 0 1 0 3.47l-7.75 4.43a2 2 0 0 1-1.75 0l-7.75-4.43a2 2 0 0 1 0-3.47L9.73 12" />
    <path d="m16.02 6 5.48 3.13a2 2 0 0 1 0 3.47l-7.75 4.43a2 2 0 0 1-1.75 0l-7.75-4.43a2 2 0 0 1 0-3.47L9.73 6" />
    <path d="m12 2 7.75 4.43a2 2 0 0 1 0 3.47l-7.75 4.43a2 2 0 0 1-1.75 0L2.5 9.9a2 2 0 0 1 0-3.47L10.25 2a2 2 0 0 1 1.75 0Z" />
  </Icon>
);

export const BarChart3Icon: React.FC<SpecificIconProps> = ({ className }) => (
  <Icon className={className}>
    <path d="M3 3v18h18" />
    <path d="M18 17V9" />
    <path d="M13 17V5" />
    <path d="M8 17v-3" />
  </Icon>
);

export const TargetIcon: React.FC<SpecificIconProps> = ({ className }) => (
  <Icon className={className}>
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="6" />
    <circle cx="12" cy="12" r="2" />
  </Icon>
);

export const GemIcon: React.FC<SpecificIconProps> = ({ className }) => (
  <Icon className={className}>
    <path d="M6 3h12l4 6-10 12L2 9z" />
    <path d="M11 3 8 9l4 12 4-12-3-6" />
    <path d="M2 9h20" />
  </Icon>
);

export const MenuIcon: React.FC<SpecificIconProps> = ({ className }) => (
  <Icon className={className}>
    <line x1="4" x2="20" y1="12" y2="12" />
    <line x1="4" x2="20" y1="6" y2="6" />
    <line x1="4" x2="20" y1="18" y2="18" />
  </Icon>
);


export const SparklesIcon: React.FC<SpecificIconProps> = ({ className }) => (
  <Icon className={className}>
    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
    <path d="M5 3v4" />
    <path d="M19 17v4" />
    <path d="M3 5h4" />
    <path d="M17 19h4" />
  </Icon>
);
