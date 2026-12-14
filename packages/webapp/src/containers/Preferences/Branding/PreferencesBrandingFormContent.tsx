import { Button, Classes, Intent, Text } from '@blueprintjs/core';
import { useFormikContext } from 'formik';
import intl from 'react-intl-universal';
import styles from './PreferencesBranding.module.scss';
import type { PreferencesBrandingFormValues } from './_types';
import { FFormGroup, Group, Stack } from '@/components';
import { FColorInput } from '@/components/Forms/FColorInput';
import { CompanyLogoUpload } from '@/containers/ElementCustomize/components/CompanyLogoUpload';
import { useIsDarkMode } from '@/hooks/useDarkMode';

/** Renders preferences branding form content using the active interface language. */
export function PreferencesBrandingFormContent() {
  return (
    <Stack style={{ flex: '1' }} spacing={10}>
      <FFormGroup name={'companyLogo'} label={intl.get('common.company_logo')}>
        <Group spacing={15} align={'left'}>
          <BrandingCompanyLogoUpload />
          <BrandingCompanyLogoDesc />
        </Group>
      </FFormGroup>

      <FFormGroup
        name={'primaryColor'}
        label={intl.get('common.primary_color')}
        helperText={intl.get('preferences.branding_templates_hint')}
      >
        <FColorInput name={'primaryColor'} />
      </FFormGroup>
    </Stack>
  );
}

/** Renders preferences branding form footer using the active interface language. */
export function PreferencesBrandingFormFooter() {
  const { isSubmitting } = useFormikContext<PreferencesBrandingFormValues>();
  const isDarkMode = useIsDarkMode();

  return (
    <Group
      style={{
        padding: '12px 0',
        borderTop: `1px solid ${isDarkMode ? 'rgba(255, 255, 255, 0.25)' : '#e1e1e1'}`,
      }}
    >
      <Button intent={Intent.PRIMARY} type={'submit'} loading={isSubmitting}>
        {intl.get('submit')}
      </Button>
    </Group>
  );
}

export function BrandingCompanyLogoUpload() {
  const { setFieldValue, values } =
    useFormikContext<PreferencesBrandingFormValues>();

  return (
    <CompanyLogoUpload
      initialPreview={values?.logoUri}
      onChange={(file: File | null) => {
        const imageUrl = file ? URL.createObjectURL(file) : '';

        setFieldValue('_logoFile', file);
        setFieldValue('logoUri', imageUrl);
        setFieldValue('logoKey', '');
      }}
      classNames={{
        root: styles.fileUploadRoot,
      }}
    />
  );
}

/** Renders branding company logo desc using the active interface language. */
function BrandingCompanyLogoDesc() {
  return (
    <Stack spacing={10} style={{ fontSize: 12, paddingTop: 12, flex: 1 }}>
      <Text className={Classes.TEXT_MUTED}>
        {intl.get('preferences.logo_usage_hint')}
      </Text>
      <Text className={Classes.TEXT_MUTED}>
        {intl.get('preferences.logo_dimensions_hint')}
      </Text>
    </Stack>
  );
}
