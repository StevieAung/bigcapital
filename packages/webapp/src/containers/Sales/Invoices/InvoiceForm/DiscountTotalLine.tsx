import { Button } from '@blueprintjs/core';
import { css } from '@emotion/css';
import { x } from '@xstyled/emotion';
import intl from 'react-intl-universal';
import type { CSSProperties } from 'react';
import {
  FFormGroup,
  FInputGroup,
  FSelect,
  TotalLinePrimitive,
} from '@/components';
import { NS } from '@/constants/classes';
import { useIsDarkMode } from '@/hooks/useDarkMode';

const borderColorStyle = (isDarkMode: boolean): CSSProperties =>
  ({
    '--x-border-bottom-color': isDarkMode
      ? 'rgba(255, 255, 255, 0.1)'
      : 'rgb(210, 221, 226)',
  }) as CSSProperties;

const inputGroupCss = css`
  & .${NS}-input {
    max-width: 110px;
    padding-left: 8px;
  }
`;
const formGroupCss = css`
  margin-bottom: 0;
`;

interface DiscountTotalLineProps {
  currencyCode: string;
  discountAmount: string | number;
}

/** Renders discount total line using the active interface language. */
export function DiscountTotalLine({
  currencyCode,
  discountAmount,
}: DiscountTotalLineProps) {
  const discountButtonInput = ({ text }: { text: string }) => (
    <Button
      small
      minimal
      className={css`
        &.${NS}-small {
          font-size: 12px;
        }
      `}
    >
      {text}
    </Button>
  );

  const discountTypeItems = [
    {
      text: currencyCode,
      value: 'amount',
      label: intl.get('common.fixed_amount'),
    },
    {
      text: '%',
      value: 'percentage',
      label: intl.get('estimated_expenses.dialog.percentage'),
    },
  ];

  const isDarkMode = useIsDarkMode();

  return (
    <TotalLinePrimitive>
      <TotalLinePrimitive.Title
        borderBottom={'1px solid var(--x-border-bottom-color)'}
        style={borderColorStyle(isDarkMode)}
      >
        <x.div
          display={'flex'}
          alignItems={'center'}
          justifyContent={'space-between'}
        >
          <x.span pr={2}>
            {intl.get('recurring_invoice.details.discount')}
          </x.span>
          <FFormGroup
            name={'discount'}
            className={formGroupCss}
            inline
            fastField
          >
            <FInputGroup
              name={'discount'}
              rightElement={
                <FSelect
                  name={'discountType'}
                  items={discountTypeItems}
                  input={discountButtonInput}
                  filterable={false}
                />
              }
              fastField
              className={inputGroupCss}
            />
          </FFormGroup>
        </x.div>
      </TotalLinePrimitive.Title>

      <TotalLinePrimitive.Amount
        textAlign={'right'}
        borderBottom={'1px solid var(--x-border-bottom-color)'}
        style={borderColorStyle(isDarkMode)}
      >
        {discountAmount}
      </TotalLinePrimitive.Amount>
    </TotalLinePrimitive>
  );
}
