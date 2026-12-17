import { Spinner } from '@blueprintjs/core';
import { Button } from '@blueprintjs/core';
import styled from 'styled-components';
import { NS } from '@/constants/classes';

export function AuthenticationLoadingOverlay() {
  return (
    <AuthOverlayRoot>
      <Spinner size={50} />
    </AuthOverlayRoot>
  );
}

const AuthOverlayRoot = styled.div`
  --x-color-background: rgba(239, 239, 233, 0.72);

  .${NS}-dark & {
    --x-color-background: rgba(5, 5, 5, 0.72);
  }
  position: absolute;
  top: 0;
  left: 0;
  bottom: 0;
  right: 0;
  background: var(--x-color-background);
  display: flex;
  justify-content: center;
`;

export const AuthInsiderContent = styled.div`
  position: relative;
`;
export const AuthInsiderCard = styled.div<{ textAlign?: string }>`
  border: 1px solid var(--color-card-border);
  box-shadow: none;
  padding: 26px 22px;
  background: var(--color-card-background);
  border-radius: var(--radius-sm);
  text-align: ${({ textAlign }) => textAlign || 'inherit'};
`;

export const AuthInsiderCopyright = styled.div`
  text-align: center;
  font-size: 12px;
  color: var(--color-muted-text);
  margin-top: 1.2rem;

  .${NS}-icon-bigcapital {
    svg {
      path {
        fill: var(--color-muted-text);
      }
    }
  }
`;

export const AuthFooterLinks = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-left: 1.2rem;
  padding-right: 1.2rem;
  margin-top: 1rem;
`;

export const AuthFooterLink = styled.p`
  color: var(--color-muted-text);
  margin: 0;
`;

export const AuthSubmitButton = styled(Button)`
  margin-top: 20px;
`;

export const AuthDivider = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--color-muted-text);
  font-size: 12px;

  &::before,
  &::after {
    content: '';
    flex: 1;
    height: 1px;
    background: var(--color-line);
  }
`;
