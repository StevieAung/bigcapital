import { useFormikContext } from 'formik';
import React from 'react';
import intl from 'react-intl-universal';
import styled from 'styled-components';
import {
  usePaymentMadeExcessAmount,
  usePaymentMadeTotals,
  type PaymentMadeFormValues,
} from './utils';
import {
  T,
  TotalLines,
  TotalLine,
  TotalLineBorderStyle,
  TotalLineTextStyle,
  FormatNumber,
} from '@/components';
import { NS } from '@/constants/classes';

/** Renders payment made form footer right using the active interface language. */
export function PaymentMadeFormFooterRight() {
  const { formattedSubtotal, formattedTotal } = usePaymentMadeTotals();
  const excessAmount = usePaymentMadeExcessAmount();
  const {
    values: { currencyCode },
  } = useFormikContext<PaymentMadeFormValues>();

  return (
    <PaymentMadeTotalLines labelColWidth={'180px'} amountColWidth={'180px'}>
      <TotalLine
        title={<T id={'payment_made_form.label.subtotal'} />}
        value={formattedSubtotal}
        borderStyle={TotalLineBorderStyle.None}
      />
      <TotalLine
        title={<T id={'payment_made_form.label.total'} />}
        value={formattedTotal}
        textStyle={TotalLineTextStyle.Bold}
      />
      <TotalLine
        title={intl.get('common.excess_amount')}
        value={
          <FormatNumber
            value={excessAmount}
            currency={currencyCode}
            noZero={false}
          />
        }
        textStyle={TotalLineTextStyle.Regular}
      />
    </PaymentMadeTotalLines>
  );
}

const PaymentMadeTotalLines = styled(TotalLines)`
  --x-color-text: #555;

  .${NS}-dark & {
    --x-color-text: var(--color-light-gray4);
  }
  width: 100%;
  color: var(--x-color-text);
`;
