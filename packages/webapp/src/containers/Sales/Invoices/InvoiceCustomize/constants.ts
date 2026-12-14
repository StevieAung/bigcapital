import intl from 'react-intl-universal';
export const MANAGE_LINK_URL = '/preferences/payment-methods';

export const initialValues = {
  templateName: '',

  // Colors
  primaryColor: '#2c3dd8',
  secondaryColor: '#2c3dd8',

  // Company logo.
  showCompanyLogo: true,
  companyLogoKey: '',
  companyLogoUri: '',

  // Top details.
  showInvoiceNumber: true,
  invoiceNumberLabel: 'Invoice number',

  // Issue date
  showDateIssue: true,
  dateIssueLabel: 'Date of Issue',

  // Due date.
  showDueDate: true,
  dueDateLabel: 'Due Date',

  // Addresses
  showCustomerAddress: true,
  showCompanyAddress: true,
  billedToLabel: 'Billed To',

  // Entries
  lineItemLabel: 'Item',
  lineRateLabel: 'Rate',
  lineTotalLabel: 'Total',

  // Totals
  showSubtotal: true,
  subtotalLabel: 'Subtotal',

  // Discount
  showDiscount: true,
  discountLabel: 'Discount',

  showTaxes: true,

  showTotal: true,
  totalLabel: 'Total',

  paymentMadeLabel: 'Payment Made',
  showPaymentMade: true,

  // Due amount
  dueAmountLabel: 'Due Amount',
  showDueAmount: true,

  // Footer paragraphs.
  termsConditionsLabel: 'Terms & Conditions',
  showTermsConditions: true,

  // Statement
  statementLabel: 'Statement',
  showStatement: true,
};

/** Returns editor labels in the active interface language without changing document defaults. */
export const getFieldsGroups = () => [
  {
    label: intl.get('common.header'),
    fields: [
      {
        labelKey: 'invoiceNumberLabel',
        enableKey: 'showInvoiceNumber',
        label: intl.get('common.invoice_no'),
      },
      {
        labelKey: 'dateIssueLabel',
        enableKey: 'showDateIssue',
        label: intl.get('common.issue_date'),
      },
      {
        labelKey: 'dueDateLabel',
        enableKey: 'showDueDate',
        label: intl.get('sales.column.due_date'),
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
        labelKey: 'discountLabel',
        enableKey: 'showDiscount',
        label: intl.get('recurring_invoice.details.discount'),
      },
      { enableKey: 'showTaxes', label: intl.get('common.taxes') },
      {
        labelKey: 'totalLabel',
        enableKey: 'showTotal',
        label: intl.get('budget.form.total'),
      },
      {
        labelKey: 'paymentMadeLabel',
        enableKey: 'showPaymentMade',
        label: intl.get('permissions.payment_made'),
      },
      {
        labelKey: 'dueAmountLabel',
        enableKey: 'showDueAmount',
        label: intl.get('due_amount'),
      },
    ],
  },
  {
    label: intl.get('common.footer'),
    fields: [
      {
        labelKey: 'termsConditionsLabel',
        enableKey: 'showTermsConditions',
        label: intl.get('pref.receipts.termsConditions.field'),
      },
      {
        labelKey: 'statementLabel',
        enableKey: 'showStatement',
        label: intl.get('payment_made_form.label.statement'),
        labelPlaceholder: 'Statement',
      },
    ],
  },
];
