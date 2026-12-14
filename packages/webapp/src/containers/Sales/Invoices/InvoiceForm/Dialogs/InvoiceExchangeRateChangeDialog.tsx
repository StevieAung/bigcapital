import { Button, Classes, Intent } from '@blueprintjs/core';
import * as FF from 'fp-ts/function';
import intl from 'react-intl-universal';
import { Dialog, DialogSuspense } from '@/components';
import withDialogRedux from '@/components/DialogReduxConnect';
import { withDialogActions } from '@/containers/Dialog/withDialogActions';

type InvoiceExchangeRateChangeDialogInnerProps = {
  dialogName: string;
  isOpen: boolean;
  closeDialog: (name: string) => void;
};

/**
 * Invoice number dialog.
 */
function InvoiceExchangeRateChangeDialogInner({
  dialogName,
  isOpen,
  // #withDialogActions
  closeDialog,
}: InvoiceExchangeRateChangeDialogInnerProps) {
  const handleConfirm = () => {
    closeDialog(dialogName);
  };

  return (
    <Dialog
      name={dialogName}
      title={intl.get('common.kindly_take_care_of_new_rates')}
      autoFocus={true}
      canEscapeKeyClose={true}
      isOpen={isOpen}
      onClose={() => {}}
    >
      <DialogSuspense>
        <div className={Classes.DIALOG_BODY}>
          <p>{intl.get('invoice.exchange_rate_adjusted')}</p>

          <p style={{ marginBottom: '30px' }}>
            {intl.get('invoice.exchange_rate_review_hint')}
          </p>
        </div>

        <div className={Classes.DIALOG_FOOTER}>
          <Button onClick={handleConfirm} intent={Intent.PRIMARY} fill>
            {intl.get('oK_')}
          </Button>
        </div>
      </DialogSuspense>
    </Dialog>
  );
}

export const InvoiceExchangeRateChangeDialog = FF.pipe(
  InvoiceExchangeRateChangeDialogInner,
  withDialogActions,
  withDialogRedux(),
);
