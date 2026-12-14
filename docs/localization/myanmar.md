# Myanmar localization

Select **မြန်မာ** during organization setup or under **Preferences → General → Language**, then save. The preference belongs to the organization and applies to its users. The locale code stored by the API is `my`.

The interface uses Myanmar Unicode and the bundled Noto Sans Myanmar font. No translation or font service is contacted at runtime. Dates retain their existing presentation, numbers use 0–9, and currency and timezone preferences remain independent of the interface language. ICU messages use `my-u-nu-latn` internally to keep interpolated counts in Latin digits.

## Translation status and review

The catalog is a **machine-assisted draft**, with manually drafted validation and ICU messages and an accounting glossary applied during drafting. It needs a fluent Myanmar accounting reviewer before release. Review the terms below first, then read them in invoices, bills, expenses, payments, and journals to check natural word order and context. Some longer draft sentences may need rewriting.

| English             | Myanmar draft               | Example translation key           |
| ------------------- | --------------------------- | --------------------------------- |
| Invoice             | အရောင်းငွေတောင်းခံလွှာ      | `invoice`                         |
| Bill                | အဝယ်ငွေတောင်းခံလွှာ         | `resource_bill_singular`          |
| Customer            | ဖောက်သည်                    | `customer`                        |
| Vendor              | ကုန်ပစ္စည်းပေးသွင်းသူ       | `vendor`                          |
| Debit               | ဒက်ဘစ်                      | `debit`                           |
| Credit              | ခရက်ဒစ်                     | `credit`                          |
| Credit note         | အရောင်းပြန်အမ်းလွှာ         | `resource_credit_note_singular`   |
| Vendor credit       | ပေးသွင်းသူထံမှ ပြန်အမ်းလွှာ | `resource_vendor_credit_singular` |
| Inventory           | ကုန်လက်ကျန်                 | `inventory`                       |
| Expense             | အသုံးစရိတ်                  | `expense`                         |
| Tax                 | အခွန်                       | `tax`                             |
| Tax rate            | အခွန်နှုန်းထား              | `common.tax_rate`                 |
| Bank account        | ဘဏ်စာရင်း                   | `common.bank_account`             |
| Clearing account    | ကြားခံရှင်းလင်းစာရင်း       | `common.clearing_account`         |
| Branch              | လုပ်ငန်းခွဲ                 | `branch`                          |
| Balance sheet       | ဘဏ္ဍာရေးအခြေအနေပြစာရင်း     | `balance_sheet`                   |
| Trial balance       | အစမ်းရှင်းတမ်း              | `trial_balance_sheet`             |
| General ledger      | အထွေထွေလယ်ဂျာစာရင်း         | `general_ledger`                  |
| Profit and loss     | အရှုံးအမြတ်စာရင်း           | `budget.type.profit_and_loss`     |
| Cash flow statement | ငွေသားစီးဆင်းမှုစာရင်း      | `cash_flow_statement`             |

The existing catalog is translated in full. Additional hardcoded interface labels were moved into the catalog for setup, settings, navigation, and core accounting flows. Additional hardcoded text in enterprise screens and customer portals is outside this release. Server-generated report labels, exports, PDFs, email bodies, and raw server errors retain their existing language; translating an editor label does not change a document's saved content or default template labels.

## Maintaining the catalog

Add English and Myanmar keys together. Preserve variable names such as `{name}`, HTML tags, Yup placeholders such as `${path}`, and the structure of ICU plural/select expressions. Date-format tokens are data and must remain unchanged. English is the runtime fallback for future missing messages; the integrity test requires complete key parity when changes are committed.

Keep stored locale codes as `my`; the numbering-system extension is only for message formatting. Organization creation and updates accept `my` without a database migration. Deploy the server allowlist update before enabling the language selector in a separately deployed webapp.

## Verification

Use Node.js 22 (`nvm use`). With dependencies and shared packages built:

```sh
pnpm exec playwright install chromium
pnpm exec playwright test --config playwright.localization.config.ts
pnpm --filter @bigcapital/server test -- --runInBand Organization.dto.spec.ts
pnpm --filter @bigcapital/webapp typecheck
pnpm run build:webapp
```

The localization suite starts Vite on port 4010 and uses isolated API fixtures; MariaDB and Redis are not needed. It checks catalog/ICU contracts, fallback, Latin-digit counts, date round-trips, Yup errors, font loading, login, setup language selection, and saving/reloading organization preferences. It also saves Myanmar login and settings screenshots in Playwright's test output.

Before release, review those screenshots and exercise actual invoice, bill, expense, and journal saves against a running development stack. Confirm Myanmar combining marks are readable in inputs, dense rows, menus, and dialogs, and confirm calculations and persisted transaction values match the English interface.

The font license is bundled alongside the font at `packages/webapp/src/style/fonts/NotoSansMyanmar-OFL.txt`.
