import { test, expect } from "@playwright/test";
import { createRequire } from "node:module";
import path from "node:path";
import english from "../../packages/webapp/src/lang/en/index.json";
import myanmar from "../../packages/webapp/src/lang/my/index.json";
import { locale } from "../../packages/webapp/src/lang/my/locale";
import {
  getMessageLocale,
  getMomentLocale,
} from "../../packages/webapp/src/lang/config";

const webappRequire = createRequire(
  path.resolve("packages/webapp/package.json"),
);
const intl = webappRequire("react-intl-universal").default;
const messageRequire = createRequire(
  webappRequire.resolve("react-intl-universal"),
);
const messageFormatRequire = createRequire(
  messageRequire.resolve("intl-messageformat"),
);
const { parse } = messageFormatRequire("intl-messageformat-parser");
const yup = webappRequire("yup");
const moment = webappRequire("moment");

interface MessageNode {
  type: number;
  value?: string;
  offset?: number;
  pluralType?: string;
  style?: unknown;
  options?: Record<string, { value: MessageNode[] }>;
}

/** Collects ICU argument contracts independently of their translated word order. */
function argumentsIn(nodes: MessageNode[]): string[] {
  const result: string[] = [];
  for (const node of nodes) {
    if (node.type === 0) continue;
    result.push(
      JSON.stringify({
        type: node.type,
        value: node.value,
        offset: node.offset,
        pluralType: node.pluralType,
        style: node.style,
        options: node.options && Object.keys(node.options).sort(),
      }),
    );
    for (const option of Object.values(node.options ?? {})) {
      result.push(...argumentsIn(option.value));
    }
  }
  return result.sort();
}

/** Checks translation coverage, ICU syntax, variables, and embedded markup. */
function catalogIntegrity() {
  expect(Object.keys(myanmar).sort()).toEqual(Object.keys(english).sort());
  for (const [key, value] of Object.entries(english)) {
    const translated = myanmar[key as keyof typeof myanmar];
    if (typeof value !== "string") {
      expect(translated, key).toEqual(value);
      continue;
    }
    expect(typeof translated, key).toBe("string");
    const text = translated as string;
    expect(text.trim().length, key).toBeGreaterThan(0);
    expect(text, key).not.toMatch(/ZXQ\d+QXZ/);
    expect(text, key).not.toMatch(/[\u1040-\u1049]/);
    expect(argumentsIn(parse(text)), key).toEqual(argumentsIn(parse(value)));
    expect((text.match(/<[^>]+>/g) ?? []).sort(), key).toEqual(
      (value.match(/<[^>]+>/g) ?? []).sort(),
    );
  }
}

/** Exercises plural and nested select messages with Latin digits and English fallback. */
async function messageFormatting() {
  const messageLocale = getMessageLocale("my");
  await intl.init({
    currentLocale: messageLocale,
    fallbackLocale: "en",
    locales: {
      [messageLocale]: myanmar,
      en: { ...english, fallback_probe: "Fallback {name}" },
    },
  });
  for (const count of [0, 1, 2, 1234]) {
    const message = intl.get("banking.reconciliation.count", { count });
    expect(message).toContain(new Intl.NumberFormat("en").format(count));
    expect(message).not.toMatch(/[\u1040-\u1049]/);
    const task = intl.get("homepage.tasks.pay_overdue_bills", {
      count,
      visibility: "shown",
    });
    expect(task).toContain(new Intl.NumberFormat("en").format(count));
    expect(task).not.toContain("{");
  }
  expect(
    intl.get("homepage.tasks.pay_overdue_bills", { visibility: "hidden" }),
  ).not.toContain("{");
  expect(intl.get("fallback_probe", { name: "Test" })).toBe("Fallback Test");
}

/** Verifies Myanmar validation substitutes translated field names and limits. */
async function validationMessages() {
  yup.setLocale(locale);
  await expect(
    yup.string().required().label("အမည်").validate(""),
  ).rejects.toThrow("အမည် ကို ဖြည့်ရန် လိုအပ်ပါသည်။");
  await expect(
    yup.string().min(10).label("စကားဝှက်").validate("short"),
  ).rejects.toThrow("စကားဝှက် သည် အနည်းဆုံး စာလုံးရေ 10 လုံး ရှိရပါမည်။");
  await expect(yup.number().label("ပမာဏ").validate("abc")).rejects.toThrow(
    "ပမာဏ သည် number အမျိုးအစား ဖြစ်ရပါမည်။",
  );
  await expect(yup.string().email().validate("invalid")).rejects.toThrow(
    "အီးမေးလ်",
  );
}

/** Confirms Myanmar does not change stored-date parsing or the English/Arabic mappings. */
function dateFormatting() {
  moment.locale(getMomentLocale("my"));
  const day = moment("2026-12-14", "YYYY-MM-DD", true);
  expect(day.format("MMM DD, YYYY")).toBe("Dec 14, 2026");
  expect(day.format("YYYY-MM-DD")).toBe("2026-12-14");
  expect(getMomentLocale("en")).toBe("en");
  expect(getMomentLocale("ar")).toBe("ar-ly");
  expect(getMessageLocale("ar")).toBe("ar");
}

test(
  "Myanmar catalog preserves every English message contract",
  catalogIntegrity,
);
test(
  "Myanmar message formatting retains Latin digits and fallback",
  messageFormatting,
);
test(
  "Myanmar Yup messages interpolate field names and constraints",
  validationMessages,
);
test(
  "Myanmar dates keep their current presentation and round-trip",
  dateFormatting,
);
