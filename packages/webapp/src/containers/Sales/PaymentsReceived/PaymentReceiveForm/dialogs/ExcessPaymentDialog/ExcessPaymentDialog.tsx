import * as FF from 'fp-ts/function';
import React from 'react';
import intl from 'react-intl-universal';
import { Dialog, DialogSuspense } from '@/components';
import withDialogRedux from '@/components/DialogReduxConnect';

const ExcessPaymentDialogContent = React.lazy(() =>
  import('./ExcessPaymentDialogContent').then((module) => ({
    default: module.ExcessPaymentDialogContent,
  })),
);

type ExcessPaymentDialogRootProps = {
  dialogName: string;
  isOpen?: boolean;
};

/**
 * Excess payment dialog of the payment received form.
 */
function ExcessPaymentDialogRoot({
  dialogName,
  isOpen,
}: ExcessPaymentDialogRootProps) {
  return (
    <Dialog
      name={dialogName}
      title={intl.get('common.excess_payment')}
      isOpen={isOpen}
      canEscapeJeyClose={true}
      autoFocus={true}
      style={{ width: 500 }}
    >
      <DialogSuspense>
        <ExcessPaymentDialogContent dialogName={dialogName} />
      </DialogSuspense>
    </Dialog>
  );
}

export const ExcessPaymentDialog = FF.pipe(
  ExcessPaymentDialogRoot,
  withDialogRedux(),
);

ExcessPaymentDialog.displayName = 'ExcessPaymentDialog';
