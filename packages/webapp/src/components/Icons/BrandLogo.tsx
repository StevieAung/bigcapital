import React from 'react';
import styled from 'styled-components';

export interface BrandLogoProps {
  /** Whether to show the full emblem + wordmark lockup or the mark only. */
  variant?: 'full' | 'mark';
  /** Height/size in pixels of the logo mark. */
  size?: number;
  /** Force white wordmark text for always-dark surfaces like the sidebar or setup rail. */
  inverted?: boolean;
  className?: string;
}

/** Renders the SupaCart Finance electric-lime emblem and optional wordmark. */
export function BrandLogo({
  variant = 'full',
  size = 34,
  inverted = false,
  className,
}: BrandLogoProps) {
  return (
    <BrandLogoRoot className={className} $inverted={inverted}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 100 100"
        width={size}
        height={size}
        fill="none"
        role="img"
        aria-label="SupaCart Finance"
      >
        <rect width="100" height="100" rx="16" fill="#0B0F0B" />
        <path
          d="M 50 18 A 29 29 0 1 0 59 74.6 L 55.7 64.6 A 18.5 18.5 0 1 1 50 28.5 Z"
          fill="#A3F536"
        />
        <path
          d="M 79 47 A 29 29 0 0 1 76.1 59.7 L 66.6 55.1 A 18.5 18.5 0 0 0 68.5 47 Z"
          fill="#A3F536"
        />
        <path
          d="M 59.4 62.6 L 76.8 69.5 Q 78.8 70.3 76.9 71.4 L 70.6 74.4 Q 69.4 75 68.8 76.2 L 66.1 82.8 Q 65.2 84.8 64.3 82.8 L 57.6 64.6 Q 56.9 61.6 59.4 62.6 Z"
          fill="#A3F536"
        />
      </svg>
      {variant === 'full' && (
        <BrandWordmark $size={size} $inverted={inverted}>
          SupaCart Finance
        </BrandWordmark>
      )}
    </BrandLogoRoot>
  );
}

const BrandLogoRoot = styled.span<{ $inverted: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  vertical-align: middle;
  color: ${({ $inverted }) =>
    $inverted ? '#ffffff' : 'var(--color-text-strong)'};
`;

const BrandWordmark = styled.span<{ $size: number; $inverted: boolean }>`
  font-family: var(--font-display);
  font-size: ${({ $size }) => Math.max(16, Math.round($size * 0.6))}px;
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1;
  color: ${({ $inverted }) =>
    $inverted ? '#ffffff' : 'var(--color-text-strong)'};
  white-space: nowrap;
`;
