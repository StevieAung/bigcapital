import { Button, Classes, Intent } from '@blueprintjs/core';
import { Form, Formik, type FormikHelpers, useFormikContext } from 'formik';
import * as FF from 'fp-ts/function';
import React from 'react';
import intl from 'react-intl-universal';
import * as Yup from 'yup';
import { usePaymentMadeFormContext } from '../../PaymentMadeFormProvider';
import { usePaymentMadeExcessAmount } from '../../utils';
import { FormatNumber } from '@/components';
import { withDialogActions } from '@/containers/Dialog/withDialogActions';

type ExcessPaymentValues = Record<string, never>;

type WithDialogActionsProps = {
  closeDialog: (name: string) => void;
};

type ExcessPaymentDialogContentRootProps = WithDialogActionsProps & {
  dialogName: string;
};

export function ExcessPaymentDialogContentRoot({
  dialogName,
  closeDialog,
}: ExcessPaymentDialogContentRootProps) {
  const { submitForm, values } = useFormikContext<{ currencyCode?: string }>();
  const { setIsExcessConfirmed } = usePaymentMadeFormContext();
  const excessAmount = usePaymentMadeExcessAmount();

  const handleSubmit = (
    _values: ExcessPaymentValues,
    { setSubmitting }: FormikHelpers<ExcessPaymentValues>,
  ) => {
    setSubmitting(true);
    setIsExcessConfirmed(true);

    return submitForm().then(() => {
      closeDialog(dialogName);
      setSubmitting(false);
    });
  };
  const handleClose = () => {
    closeDialog(dialogName);
  };

  return (
    <Formik
      initialValues={{} as ExcessPaymentValues}
      validationSchema={Yup.object().shape({})}
      onSubmit={handleSubmit}
    >
      <Form>
        <ExcessPaymentDialogContentForm
          excessAmount={
            <FormatNumber
              value={excessAmount}
              currency={values.currencyCode}
              noZero={false}
            />
          }
          onClose={handleClose}
        />
      </Form>
    </Formik>
  );
}

export const ExcessPaymentDialogContent = FF.pipe(
  ExcessPaymentDialogContentRoot,
  withDialogActions,
);

type ExcessPaymentDialogContentFormProps = {
  onClose?: () => void;
  excessAmount: React.ReactNode;
};

/** Renders excess payment dialog content form using the active interface language. */
function ExcessPaymentDialogContentForm({
  onClose,
  excessAmount,
}: ExcessPaymentDialogContentFormProps) {
  const { submitForm, isSubmitting } = useFormikContext();

  const handleCloseBtn = () => {
    onClose && onClose();
  };

  return (
    <>
      <div className={Classes.DIALOG_BODY}>
        <p style={{ marginBottom: 20 }}>
          {intl.get('payment_made.confirm_excess_credit')}{' '}
          <strong>{excessAmount}</strong>
        </p>
      </div>

      <div className={Classes.DIALOG_FOOTER}>
        <div className={Classes.DIALOG_FOOTER_ACTIONS}>
          <Button
            intent={Intent.PRIMARY}
            loading={isSubmitting}
            disabled={isSubmitting}
            onClick={() => submitForm()}
          >
            {intl.get('common.save_payment_as_credit')}
          </Button>
          <Button onClick={handleCloseBtn}>{intl.get('cancel')}</Button>
        </div>
      </div>
    </>
  );
}
