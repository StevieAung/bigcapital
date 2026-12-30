import {
  Button,
  Callout,
  FormGroup,
  HTMLSelect,
  Tab,
  Tabs,
} from '@blueprintjs/core';
import { Form, Formik } from 'formik';
import intl from 'react-intl-universal';
import { FinancialStatementDateRange } from '../FinancialStatementDateRange';
import { FinancialStatementHeader } from '../FinancialStatementHeader';
import { formatReportDate } from '../utils/formatReportDate';
import type {
  SalesReportQuery,
  SalesReportTableResponse,
  SalesReportTransactionType,
} from '@bigcapital/sdk-ts';
import { Col, FormattedMessage as T, Row } from '@/components';

interface FilterFormValues {
  fromDate: string | Date | null;
  toDate: string | Date | null;
  transactionType: string;
  customerId: string;
}

interface SalesReportFiltersProps {
  query: SalesReportQuery;
  transactionTypes: SalesReportTableResponse['transactionTypes'];
  customers: SalesReportTableResponse['customers'];
  isOpen: boolean;
  onApply: (query: SalesReportQuery) => void;
  onClose: () => void;
}

/** Renders the filter drawer for Sales Report date range, type, and customer. */
export function SalesReportFilters({
  query,
  transactionTypes,
  customers,
  isOpen,
  onApply,
  onClose,
}: SalesReportFiltersProps) {
  return (
    <FinancialStatementHeader isOpen={isOpen} drawerProps={{ onClose }}>
      <Formik<FilterFormValues>
        initialValues={{
          fromDate: query.fromDate ?? '',
          toDate: query.toDate ?? '',
          transactionType: query.transactionType ?? '',
          customerId: query.customerId ? String(query.customerId) : '',
        }}
        enableReinitialize
        validateOnMount
        validate={({ fromDate, toDate }) => {
          if (
            fromDate &&
            toDate &&
            formatReportDate(fromDate) > formatReportDate(toDate)
          ) {
            return { toDate: intl.get('report.invalid_range') };
          }
          return {};
        }}
        onSubmit={(
          { fromDate, toDate, transactionType, customerId },
          { setSubmitting },
        ) => {
          onApply({
            fromDate: formatReportDate(fromDate),
            toDate: formatReportDate(toDate),
            transactionType:
              (transactionType as SalesReportTransactionType) || undefined,
            customerId: customerId ? Number(customerId) : undefined,
          });
          setSubmitting(false);
        }}
      >
        {({ values, errors, handleChange, isValid, resetForm }) => (
          <Form>
            <Tabs vertical>
              <Tab
                id="general"
                title={<T id="general" />}
                panel={
                  <>
                    <FinancialStatementDateRange
                      allDatesLabel={intl.get('report.all_dates')}
                    />
                    <Row>
                      <Col xs={4}>
                        <FormGroup
                          label={intl.get('transaction_type')}
                          labelFor="sales-report-type"
                        >
                          <HTMLSelect
                            id="sales-report-type"
                            name="transactionType"
                            value={values.transactionType}
                            onChange={handleChange}
                            fill
                          >
                            <option value="">
                              {intl.get('report.sales_report.all_types')}
                            </option>
                            {transactionTypes.map(({ value, label }) => (
                              <option key={value} value={value}>
                                {label}
                              </option>
                            ))}
                          </HTMLSelect>
                        </FormGroup>
                      </Col>
                      <Col xs={4}>
                        <FormGroup
                          label={intl.get('customer')}
                          labelFor="sales-report-customer"
                        >
                          <HTMLSelect
                            id="sales-report-customer"
                            name="customerId"
                            value={values.customerId}
                            onChange={handleChange}
                            fill
                          >
                            <option value="">
                              {intl.get('report.sales_report.all_customers')}
                            </option>
                            {customers.map((c) => (
                              <option key={c.id} value={String(c.id)}>
                                {c.displayName}
                              </option>
                            ))}
                          </HTMLSelect>
                        </FormGroup>
                      </Col>
                    </Row>
                    {errors.toDate && (
                      <Callout intent="danger" role="alert">
                        {errors.toDate}
                      </Callout>
                    )}
                  </>
                }
              />
            </Tabs>
            <div className="financial-header-drawer__footer">
              <Button
                className="mr1"
                intent="primary"
                type="submit"
                disabled={!isValid}
              >
                <T id="calculate_report" />
              </Button>
              <Button
                minimal
                type="button"
                onClick={() => {
                  resetForm();
                  onClose();
                }}
              >
                <T id="cancel" />
              </Button>
            </div>
          </Form>
        )}
      </Formik>
    </FinancialStatementHeader>
  );
}
