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
  CashBankBookAccountOption,
  CashBankBookReportQuery,
} from '@bigcapital/sdk-ts';
import { Col, FormattedMessage as T, Row } from '@/components';

interface FilterFormValues {
  fromDate: string | Date | null;
  toDate: string | Date | null;
  accountId: string;
}

interface CashBankBookFiltersProps {
  query: CashBankBookReportQuery;
  accounts: CashBankBookAccountOption[];
  isOpen: boolean;
  onApply: (query: CashBankBookReportQuery) => void;
  onClose: () => void;
}

/** Renders the filter drawer for Cash & Bank Book date range and account selection. */
export function CashBankBookFilters({
  query,
  accounts,
  isOpen,
  onApply,
  onClose,
}: CashBankBookFiltersProps) {
  return (
    <FinancialStatementHeader isOpen={isOpen} drawerProps={{ onClose }}>
      <Formik<FilterFormValues>
        initialValues={{
          fromDate: query.fromDate ?? '',
          toDate: query.toDate ?? '',
          accountId: query.accountId ? String(query.accountId) : '',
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
        onSubmit={({ fromDate, toDate, accountId }, { setSubmitting }) => {
          onApply({
            fromDate: formatReportDate(fromDate),
            toDate: formatReportDate(toDate),
            accountId: accountId ? Number(accountId) : undefined,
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
                          label={intl.get('report.cash_bank_book.account')}
                          labelFor="cash-bank-book-account"
                        >
                          <HTMLSelect
                            id="cash-bank-book-account"
                            name="accountId"
                            value={values.accountId}
                            onChange={handleChange}
                            fill
                          >
                            <option value="">
                              {intl.get('report.cash_bank_book.all_accounts')}
                            </option>
                            {accounts.map((acc) => (
                              <option key={acc.id} value={String(acc.id)}>
                                {acc.code
                                  ? `${acc.code} — ${acc.name}`
                                  : acc.name}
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
