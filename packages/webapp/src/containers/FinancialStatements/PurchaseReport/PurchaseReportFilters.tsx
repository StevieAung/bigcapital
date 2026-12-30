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
  PurchaseReportQuery,
  PurchaseReportTableResponse,
  PurchaseReportTransactionType,
} from '@bigcapital/sdk-ts';
import { Col, FormattedMessage as T, Row } from '@/components';

interface FilterFormValues {
  fromDate: string | Date | null;
  toDate: string | Date | null;
  transactionType: string;
  vendorId: string;
}

interface PurchaseReportFiltersProps {
  query: PurchaseReportQuery;
  transactionTypes: PurchaseReportTableResponse['transactionTypes'];
  vendors: PurchaseReportTableResponse['vendors'];
  isOpen: boolean;
  onApply: (query: PurchaseReportQuery) => void;
  onClose: () => void;
}

/** Renders the filter drawer for Purchase Report date range, type, and vendor. */
export function PurchaseReportFilters({
  query,
  transactionTypes,
  vendors,
  isOpen,
  onApply,
  onClose,
}: PurchaseReportFiltersProps) {
  return (
    <FinancialStatementHeader isOpen={isOpen} drawerProps={{ onClose }}>
      <Formik<FilterFormValues>
        initialValues={{
          fromDate: query.fromDate ?? '',
          toDate: query.toDate ?? '',
          transactionType: query.transactionType ?? '',
          vendorId: query.vendorId ? String(query.vendorId) : '',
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
          { fromDate, toDate, transactionType, vendorId },
          { setSubmitting },
        ) => {
          onApply({
            fromDate: formatReportDate(fromDate),
            toDate: formatReportDate(toDate),
            transactionType:
              (transactionType as PurchaseReportTransactionType) || undefined,
            vendorId: vendorId ? Number(vendorId) : undefined,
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
                          labelFor="purchase-report-type"
                        >
                          <HTMLSelect
                            id="purchase-report-type"
                            name="transactionType"
                            value={values.transactionType}
                            onChange={handleChange}
                            fill
                          >
                            <option value="">
                              {intl.get('report.purchase_report.all_types')}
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
                          label={intl.get('vendor')}
                          labelFor="purchase-report-vendor"
                        >
                          <HTMLSelect
                            id="purchase-report-vendor"
                            name="vendorId"
                            value={values.vendorId}
                            onChange={handleChange}
                            fill
                          >
                            <option value="">
                              {intl.get('report.purchase_report.all_vendors')}
                            </option>
                            {vendors.map((v) => (
                              <option key={v.id} value={String(v.id)}>
                                {v.displayName}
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
