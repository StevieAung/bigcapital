import { Button, Intent } from '@blueprintjs/core';
import { useFormikContext } from 'formik';
import intl from 'react-intl-universal';
import { useStripeIntegrationEditBoot } from './StripeIntegrationEditBoot';
import { AccountsSelect, FFormGroup, Group, Stack } from '@/components';
import { useDrawerContext } from '@/components/Drawer/DrawerProvider';
import { ACCOUNT_TYPE } from '@/constants';
import { useDrawerActions } from '@/hooks/state';

/** Renders stripe integration edit form content using the active interface language. */
export function StripeIntegrationEditFormContent() {
  const { accounts } = useStripeIntegrationEditBoot();

  return (
    <Stack spacing={0} style={{ padding: 20 }}>
      <FFormGroup
        name={'bankAccountId'}
        label={intl.get('common.bank_account')}
        style={{ maxWidth: 300 }}
        helperText={intl.get('preferences.stripe_bank_account_hint')}
      >
        <AccountsSelect
          name={'bankAccountId'}
          items={accounts}
          filterByTypes={[ACCOUNT_TYPE.CASH, ACCOUNT_TYPE.BANK]}
          fastField
          fill
          allowCreate
        />
      </FFormGroup>

      <FFormGroup
        name={'clearingAccountId'}
        label={intl.get('common.clearing_account')}
        subLabel="Liability Account"
        helperText={intl.get('preferences.stripe_clearing_account_hint')}
        style={{ maxWidth: 300 }}
      >
        <AccountsSelect
          name={'clearingAccountId'}
          items={accounts}
          filterByTypes={[ACCOUNT_TYPE.OTHER_CURRENT_LIABILITY]}
          fastField
          fill
          allowCreate
        />
      </FFormGroup>
    </Stack>
  );
}

/** Renders stripe integration edit form footer using the active interface language. */
export function StripeIntegrationEditFormFooter() {
  const { name } = useDrawerContext();
  const { closeDrawer } = useDrawerActions();
  const { submitForm, isSubmitting } = useFormikContext();

  const handleSubmitBtnClick = () => {
    submitForm();
  };
  const handleCancelBtnClick = () => {
    closeDrawer(name);
  };

  return (
    <>
      <Group spacing={10}>
        <Button
          intent={Intent.PRIMARY}
          loading={isSubmitting}
          onClick={handleSubmitBtnClick}
        >
          {intl.get('save')}
        </Button>
        <Button onClick={handleCancelBtnClick}>{intl.get('cancel')}</Button>
      </Group>
    </>
  );
}
