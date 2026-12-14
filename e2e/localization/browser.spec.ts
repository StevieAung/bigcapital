import { test, expect, type Page, type Route } from "@playwright/test";
import english from "../../packages/webapp/src/lang/en/index.json";
import myanmar from "../../packages/webapp/src/lang/my/index.json";

// These tests exercise the real webapp with isolated API fixtures, without a database.
test.use({ storageState: { cookies: [], origins: [] } });

interface OrganizationFixture {
  is_ready: boolean;
  is_build_running: boolean;
  metadata: {
    name: string;
    language: string;
    base_currency: string;
    fiscal_year: string;
    date_format: string;
    timezone: string;
    location: string;
  };
}

/** Serves organization and authentication fixtures through the real SDK request path. */
async function mockOrganization(page: Page, ready = true) {
  const organization: OrganizationFixture = {
    is_ready: ready,
    is_build_running: false,
    metadata: {
      name: "Myanmar Test Organization",
      language: "en",
      base_currency: "USD",
      fiscal_year: "january",
      date_format: "MM/DD/YYYY",
      timezone: "Asia/Yangon",
      location: "MM",
    },
  };
  const updates: Record<string, unknown>[] = [];

  /** Supplies fixture responses and retains organization changes across page reloads. */
  async function respond(route: Route) {
    const request = route.request();
    const pathname = new URL(request.url()).pathname;
    let body: unknown = {};
    if (pathname === "/api/organization/current") body = organization;
    else if (pathname === "/api/organization" && request.method() === "PUT") {
      const values = request.postDataJSON();
      updates.push(values);
      Object.assign(organization.metadata, values);
    } else if (pathname === "/api/auth/account") {
      body = {
        id: 1,
        email: "localization@example.test",
        verified: true,
        first_name: "Myanmar",
        last_name: "Tester",
      };
    } else if (pathname === "/api/auth/meta")
      body = { signup_disabled: false, google_enabled: false };
    else if (pathname === "/api/dashboard/boot")
      body = { abilities: [], features: [] };
    else if (pathname === "/api/workspaces") body = [];
    else if (pathname === "/api/date-formats")
      body = [{ key: "MM/DD/YYYY", label: "12/14/2026 [MM/DD/YYYY]" }];
    else if (pathname === "/api/organization/base-currency-mutate")
      body = { abilities: [] };
    else if (pathname === "/api/organization/build")
      body = { data: { job_id: "localization-job" } };
    await route.fulfill({ json: body });
  }

  await page.route("**/api/**", respond);
  const url = new URL(test.info().project.use.baseURL as string).origin;
  await page.context().addCookies([
    { name: "token", value: "localization-test-token", url },
    { name: "organization_id", value: "localization-test-organization", url },
    { name: "authenticated_user_id", value: "1", url },
    { name: "locale", value: "en", url },
  ]);
  return { organization, updates };
}

/** Supplies the public login metadata without contacting an API server. */
async function mockAuthMetadata({ page }: { page: Page }) {
  /** Returns the public authentication feature flags. */
  async function respond(route: Route) {
    await route.fulfill({
      json: { signup_disabled: false, google_enabled: false },
    });
  }
  await page.route("**/api/auth/meta", respond);
}

test.beforeEach(mockAuthMetadata);

/** Checks Myanmar rendering, bundled fonts, and translated required-field messages. */
async function myanmarLogin({ page }: { page: Page }) {
  await page.goto("/auth/login?lang=my");
  await expect(page.locator("html")).toHaveAttribute("lang", "my", {
    timeout: 30_000,
  });
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  const submit = page.getByRole("button", {
    name: myanmar.log_in,
    exact: true,
  });
  await expect(submit).toBeVisible({ timeout: 30_000 });
  await submit.click();
  await expect(
    page.getByText(/ကို ဖြည့်ရန် လိုအပ်ပါသည်။/).first(),
  ).toBeVisible();
  /** Waits for the locally bundled Myanmar face to finish loading. */
  const loaded = await page.evaluate(async () => {
    await document.fonts.load('14px "Noto Sans Myanmar"', "မြန်မာ");
    return document.fonts.check('14px "Noto Sans Myanmar"', "မြန်မာ");
  });
  expect(loaded).toBe(true);
  await page.screenshot({
    path: test.info().outputPath("myanmar-login.png"),
    fullPage: true,
  });
}

/** Checks the persisted locale cookie and English/Arabic boot behavior. */
async function languageCookies({ page }: { page: Page }) {
  const url = new URL(test.info().project.use.baseURL as string).origin;
  for (const [locale, direction, caption] of [
    ["ar", "rtl", null],
    ["my", "ltr", myanmar.log_in],
    ["en", "ltr", english.log_in],
  ] as const) {
    await page.context().addCookies([{ name: "locale", value: locale, url }]);
    await page.goto("/auth/login");
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page.locator("html")).toHaveAttribute("dir", direction);
    if (caption)
      await expect(
        page.getByRole("button", { name: caption, exact: true }),
      ).toBeVisible({ timeout: 30_000 });
  }
}

/** Verifies setup offers Myanmar through the same selector as organization preferences. */
async function onboardingLanguage({ page }: { page: Page }) {
  await mockOrganization(page, false);
  await page.goto("/setup");
  const language = page.getByTestId("organization-language");
  await language.getByRole("button").click();
  await page.getByText("မြန်မာ", { exact: true }).click();
  await expect(language.getByRole("button")).toHaveText("မြန်မာ", {
    timeout: 30_000,
  });
}

/** Saves Myanmar through preferences, reloads it, and switches the organization back to English. */
async function persistedOrganizationLanguage({ page }: { page: Page }) {
  test.setTimeout(120_000);
  const { organization, updates } = await mockOrganization(page);
  await page.goto("/preferences/general");
  const language = page.getByTestId("organization-language");
  await language.getByRole("button").click();
  await page.getByText("မြန်မာ", { exact: true }).click();
  await page.getByRole("button", { name: english.save, exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "my", {
    timeout: 30_000,
  });
  await expect(language.getByRole("button")).toHaveText("မြန်မာ", {
    timeout: 30_000,
  });
  expect(organization.metadata.language).toBe("my");
  expect(updates[0]).toMatchObject({
    language: "my",
    base_currency: "USD",
    date_format: "MM/DD/YYYY",
    timezone: "Asia/Yangon",
  });
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "my", {
    timeout: 30_000,
  });
  await expect(
    page.getByText(myanmar["common.organization_address"], { exact: true }),
  ).toBeVisible();
  await page.screenshot({
    path: test.info().outputPath("myanmar-preferences.png"),
    fullPage: true,
  });
  await language.getByRole("button").click();
  await page.getByText(myanmar.english, { exact: true }).click();
  await page.getByRole("button", { name: myanmar.save, exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en", {
    timeout: 30_000,
  });
  await expect(language.getByRole("button")).toHaveText("English", {
    timeout: 30_000,
  });
  expect(organization.metadata.language).toBe("en");
}

test("Myanmar login renders Unicode and validation messages", myanmarLogin);
test(
  "locale cookies preserve Myanmar and English/Arabic direction",
  languageCookies,
);
test(
  "onboarding offers Myanmar as an organization language",
  onboardingLanguage,
);
test(
  "organization language survives saving and reload",
  persistedOrganizationLanguage,
);
