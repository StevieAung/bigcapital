import { Button, Intent } from '@blueprintjs/core';
import { useFormikContext } from 'formik';
import intl from 'react-intl-universal';
import { useSendMailItems } from '../../Estimates/SendMailViewDrawer/hooks';
import { SendMailViewFromAddressField } from '../../Estimates/SendMailViewDrawer/SendMailViewFromAddressField';
import { SendMailViewMessageField } from '../../Estimates/SendMailViewDrawer/SendMailViewMessageField';
import { SendMailViewToAddressField } from '../../Estimates/SendMailViewDrawer/SendMailViewToAddressField';
import { usePaymentReceivedFormatArgsOptions } from './_hooks';
import { usePaymentReceivedSendMailBoot } from './PaymentReceivedMailBoot';
import { FCheckbox, FFormGroup, FInputGroup, Group, Stack } from '@/components';
import { useDrawerContext } from '@/components/Drawer/DrawerProvider';
import { useDrawerActions } from '@/hooks/state';
import { useIsDarkMode } from '@/hooks/useDarkMode';

/** Renders the payment email fields with the organization's available senders. */
export function PaymentReceivedSendMailFields() {
  const { paymentReceivedMailState } = usePaymentReceivedSendMailBoot();
  const argsOptions = usePaymentReceivedFormatArgsOptions();
  const items = useSendMailItems();

  return (
    <Stack flex={1}>
      <Stack spacing={0} overflow="auto" flex="1" p={'30px'}>
        <SendMailViewFromAddressField
          fromOptions={paymentReceivedMailState?.fromOptions}
        />
        <SendMailViewToAddressField
          toMultiSelectProps={{ items }}
          ccMultiSelectProps={{ items }}
          bccMultiSelectProps={{ items }}
        />
        <FFormGroup label={intl.get('submit')} name={'subject'}>
          <FInputGroup name={'subject'} large fastField />
        </FFormGroup>

        <SendMailViewMessageField argsOptions={argsOptions} />

        <Group>
          <FCheckbox name={'attachPdf'} label={intl.get('common.attach_pdf')} />
        </Group>
      </Stack>

      <PaymentReceivedSendMailFooter />
    </Stack>
  );
}

/** Renders payment received send mail footer using the active interface language. */
function PaymentReceivedSendMailFooter() {
  const { isSubmitting } = useFormikContext();
  const { name } = useDrawerContext();
  const { closeDrawer } = useDrawerActions();
  const isDarkMode = useIsDarkMode();

  const handleClose = () => {
    closeDrawer(name);
  };

  return (
    <Group
      py={'12px'}
      px={'16px'}
      borderTopWidth={1}
      borderTopStyle={'solid'}
      borderTopColor={isDarkMode ? 'rgba(255, 255, 255, 0.2)' : '#d8d8d9'}
      position={'apart'}
    >
      <Group spacing={10} ml={'auto'}>
        <Button
          disabled={isSubmitting}
          onClick={handleClose}
          style={{ minWidth: '65px' }}
        >
          {intl.get('close')}
        </Button>

        <Button
          intent={Intent.PRIMARY}
          loading={isSubmitting}
          style={{ minWidth: '85px' }}
          type="submit"
        >
          {intl.get('credit_note.action.send_mail')}
        </Button>
      </Group>
    </Group>
  );
}
