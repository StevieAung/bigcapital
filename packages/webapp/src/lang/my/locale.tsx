/* eslint-disable no-template-curly-in-string -- Yup interpolates these placeholders at validation time. */
import type { LocaleObject } from 'yup';

/** Myanmar validation messages retain Yup's field and constraint placeholders. */
export const locale: LocaleObject = {
  mixed: {
    default: '${path} သည် မမှန်ကန်ပါ။',
    required: '${path} ကို ဖြည့်ရန် လိုအပ်ပါသည်။',
    oneOf: '${path} သည် အောက်ပါတန်ဖိုးများထဲမှ တစ်ခု ဖြစ်ရပါမည်: ${values}',
    notOneOf: '${path} သည် အောက်ပါတန်ဖိုးများထဲမှ မဖြစ်ရပါ: ${values}',
    /** Describes a value whose type does not match the field's schema. */
    notType: ({ path, type }) => `${path} သည် ${type} အမျိုးအစား ဖြစ်ရပါမည်။`,
    defined: '${path} တွင် တန်ဖိုး ရှိရပါမည်။',
  },
  string: {
    length: '${path} သည် စာလုံးရေ ${length} လုံး အတိအကျ ရှိရပါမည်။',
    min: '${path} သည် အနည်းဆုံး စာလုံးရေ ${min} လုံး ရှိရပါမည်။',
    max: '${path} သည် အများဆုံး စာလုံးရေ ${max} လုံးသာ ရှိရပါမည်။',
    matches: '${path} သည် အောက်ပါပုံစံနှင့် ကိုက်ညီရပါမည်: ${regex}',
    email: '${path} သည် မှန်ကန်သော အီးမေးလ်လိပ်စာ ဖြစ်ရပါမည်။',
    url: '${path} သည် မှန်ကန်သော URL ဖြစ်ရပါမည်။',
    trim: '${path} ၏ ရှေ့နှင့်နောက်တွင် နေရာလွတ် မရှိရပါ။',
    lowercase: '${path} သည် အင်္ဂလိပ်စာလုံးအသေးများ ဖြစ်ရပါမည်။',
    uppercase: '${path} သည် အင်္ဂလိပ်စာလုံးအကြီးများ ဖြစ်ရပါမည်။',
  },
  number: {
    min: '${path} သည် ${min} ထက် ကြီးရမည် သို့မဟုတ် ညီရပါမည်။',
    max: '${path} သည် ${max} ထက် ငယ်ရမည် သို့မဟုတ် ညီရပါမည်။',
    lessThan: '${path} သည် ${less} ထက် ငယ်ရပါမည်။',
    moreThan: '${path} သည် ${more} ထက် ကြီးရပါမည်။',
    positive: '${path} သည် အပေါင်းကိန်း ဖြစ်ရပါမည်။',
    negative: '${path} သည် အနုတ်ကိန်း ဖြစ်ရပါမည်။',
    integer: '${path} သည် ကိန်းပြည့် ဖြစ်ရပါမည်။',
  },
  date: {
    min: '${path} သည် ${min} နောက်ပိုင်း ဖြစ်ရပါမည်။',
    max: '${path} သည် ${max} မတိုင်မီ ဖြစ်ရပါမည်။',
  },
  boolean: {},
  object: {
    noUnknown: '${path} တွင် သတ်မှတ်ထားခြင်း မရှိသော အကွက်များ မပါဝင်ရပါ။',
  },
  array: {
    min: '${path} တွင် အနည်းဆုံး ${min} ခု ရှိရပါမည်။',
    max: '${path} တွင် အများဆုံး ${max} ခုသာ ရှိရပါမည်။',
  },
};
