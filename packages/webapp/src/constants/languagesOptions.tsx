import intl from 'react-intl-universal';

/** Returns the organization languages offered during setup and in preferences. */
export const getLanguages = (): Array<{ name: string; value: string }> => [
  { name: intl.get('english'), value: 'en' },
  { name: 'မြန်မာ', value: 'my' },
];
