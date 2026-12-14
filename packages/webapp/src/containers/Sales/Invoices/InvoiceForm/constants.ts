import intl from 'react-intl-universal';
import { TaxType } from '@/interfaces/TaxRates';

/** Returns editor labels in the active interface language without changing document defaults. */
export const getInclusiveButtonOptions = () => [
  { key: TaxType.Inclusive, label: intl.get('common.inclusive_of_tax') },
  { key: TaxType.Exclusive, label: intl.get('common.exclusive_of_tax') },
];
