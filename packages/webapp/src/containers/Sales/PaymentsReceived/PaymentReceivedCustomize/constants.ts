import intl from 'react-intl-universal';
export const initialValues = {
  templateName: '',

  // Colors
  primaryColor: '#2c3dd8',
  secondaryColor: '#2c3dd8',

  // Company logo.
  showCompanyLogo: true,
  companyLogoUri: '',
  companyLogoKey: '',

  // Top details.
  showPaymentReceivedNumber: true,
  paymentReceivedNumberLabel: 'Payment number',

  // Payment date
  showPaymentReceivedDate: true,
  paymentReceivedDateLabel: 'Date of Issue',

  // Company address
  showCompanyAddress: true,

  // Customer address
  showCustomerAddress: true,
  billedToLabel: 'Billed To',

  // Subtotal
  showSubtotal: true,
  subtotalLabel: 'Subtotal',

  // Total
  showTotal: true,
  totalLabel: 'Total',
};

/** Returns editor labels in the active interface language without changing document defaults. */
export const getFieldsGroups = () => [
  {
    label: intl.get('common.header'),
    fields: [
      {
        labelKey: 'paymentReceivedNumberLabel',
        enableKey: 'showPaymentReceivedNumber',
        label: intl.get('payment_no'),
      },
      {
        labelKey: 'paymentReceivedDateLabel',
        enableKey: 'showPaymentReceivedDate',
        label: intl.get('payment_date'),
      },
      {
        enableKey: 'showCustomerAddress',
        labelKey: 'billedToLabel',
        label: intl.get('common.bill_to'),
      },
      {
        enableKey: 'showCompanyAddress',
        label: intl.get('common.billed_from'),
      },
    ],
  },
  {
    label: intl.get('common.totals'),
    fields: [
      {
        labelKey: 'subtotalLabel',
        enableKey: 'showSubtotal',
        label: intl.get('recurring_journal.details.subtotal'),
      },
      {
        labelKey: 'totalLabel',
        enableKey: 'showTotal',
        label: intl.get('budget.form.total'),
      },
    ],
  },
];
