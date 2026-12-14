import { Intent } from '@blueprintjs/core';
import { css } from '@emotion/css';
import { Form, Formik, FormikHelpers } from 'formik';
import intl from 'react-intl-universal';
import { PaymentReceivedSendMailFormSchema } from './_types';
import { PaymentReceivedSendMailFormValues } from './_types';
import { usePaymentReceivedSendMailBoot } from './PaymentReceivedMailBoot';
import { AppToaster } from '@/components';
import { useDrawerContext } from '@/components/Drawer/DrawerProvider';
import { useSendPaymentReceiveMail } from '@/hooks/query';
import { useDrawerActions } from '@/hooks/state';
import { transformToForm } from '@/utils';

const initialValues: PaymentReceivedSendMailFormValues = {
  subject: '',
  message: '',
  to: [],
  cc: [],
  bcc: [],
  from: [],
  attachPdf: true,
};

interface PaymentReceivedSendMailFormProps {
  children: React.ReactNode;
}

/** Renders payment received send mail form using the active interface language. */
export function PaymentReceivedSendMailForm({
  children,
}: PaymentReceivedSendMailFormProps) {
  const { mutateAsync: sendPaymentMail } = useSendPaymentReceiveMail();
  const { paymentReceivedId, paymentReceivedMailState } =
    usePaymentReceivedSendMailBoot();

  const { name } = useDrawerContext();
  const { closeDrawer } = useDrawerActions();

  const _initialValues: PaymentReceivedSendMailFormValues = {
    ...initialValues,
    ...transformToForm(paymentReceivedMailState, initialValues),
  };
  /** Submits the form and displays translated success or failure feedback. */
  const handleSubmit = (
    values: PaymentReceivedSendMailFormValues,
    { setSubmitting }: FormikHelpers<PaymentReceivedSendMailFormValues>,
  ) => {
    setSubmitting(true);
    sendPaymentMail([
      paymentReceivedId,
      {
        ...values,
        toOptions: paymentReceivedMailState?.toOptions ?? [],
        fromOptions: paymentReceivedMailState?.fromOptions ?? [],
      },
    ])
      .then(() => {
        AppToaster.show({
          message: intl.get('invoice.mail_sent'),
          intent: Intent.SUCCESS,
        });
        setSubmitting(false);
        closeDrawer(name);
      })
      .catch(() => {
        setSubmitting(false);
        AppToaster.show({
          message: intl.get('something_went_wrong'),
          intent: Intent.SUCCESS,
        });
      });
  };

  return (
    <Formik
      initialValues={_initialValues}
      validationSchema={PaymentReceivedSendMailFormSchema}
      onSubmit={handleSubmit}
    >
      <Form
        className={css`
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        `}
      >
        {children}
      </Form>
    </Formik>
  );
}
