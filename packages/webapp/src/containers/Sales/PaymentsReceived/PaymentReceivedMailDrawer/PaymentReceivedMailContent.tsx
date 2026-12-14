import { Classes } from '@blueprintjs/core';
import intl from 'react-intl-universal';
import { SendMailViewHeader } from '../../Estimates/SendMailViewDrawer/SendMailViewHeader';
import { SendMailViewLayout } from '../../Estimates/SendMailViewDrawer/SendMailViewLayout';
import { PaymentReceivedSendMailBoot } from './PaymentReceivedMailBoot';
import { PaymentReceivedSendMailFields } from './PaymentReceivedMailFields';
import { PaymentReceivedSendMailForm } from './PaymentReceivedMailForm';
import { PaymentReceivedSendMailPreview } from './PaymentReceivedMailPreviewTabs';
import { Stack } from '@/components';

/** Renders payment received send mail content using the active interface language. */
export function PaymentReceivedSendMailContent() {
  return (
    <Stack className={Classes.DRAWER_BODY}>
      <PaymentReceivedSendMailBoot>
        <PaymentReceivedSendMailForm>
          <SendMailViewLayout
            header={
              <SendMailViewHeader
                label={intl.get('common.send_payment_mail')}
              />
            }
            fields={<PaymentReceivedSendMailFields />}
            preview={<PaymentReceivedSendMailPreview />}
          />
        </PaymentReceivedSendMailForm>
      </PaymentReceivedSendMailBoot>
    </Stack>
  );
}
