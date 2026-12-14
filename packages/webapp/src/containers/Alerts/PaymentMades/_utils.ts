import { Intent } from '@blueprintjs/core';
import intl from 'react-intl-universal';
import { AppToaster } from '@/components';

interface DeleteError {
  type: string;
}

/** Displays translated feedback when a matched payment cannot be deleted. */
export const handleDeleteErrors = (errors: DeleteError[]): void => {
  if (errors.find((e) => e.type === 'CANNOT_DELETE_TRANSACTION_MATCHED')) {
    AppToaster.show({
      intent: Intent.DANGER,
      message: intl.get('transaction.cannot_delete_bank_match'),
    });
  }
};
