import { Classes } from '@blueprintjs/core';
import intl from 'react-intl-universal';
import { getFieldsGroups } from './constants';
import { Stack } from '@/components';
import {
  ElementCustomizeFieldsGroup,
  ElementCustomizeContentItemFieldGroup,
} from '@/containers/ElementCustomize/ElementCustomizeFieldsGroup';

/** Renders invoice customize content fields using the active interface language. */
export function InvoiceCustomizeContentFields() {
  return (
    <Stack
      spacing={10}
      style={{ padding: 20, paddingBottom: 40, flex: '1 1 auto' }}
    >
      <Stack spacing={10}>
        <h3 style={{ fontWeight: 600 }}>
          {intl.get('common.invoice_content')}
        </h3>
        <p className={Classes.TEXT_MUTED}>
          {intl.get('invoice.customize_content_hint')}
        </p>
      </Stack>

      <Stack>
        {getFieldsGroups().map((group) => (
          <ElementCustomizeFieldsGroup label={group.label}>
            {group.fields.map((item, index) => (
              <ElementCustomizeContentItemFieldGroup
                key={index}
                inputGroupProps={{
                  name: item.enableKey,
                  label: item.label,
                }}
                switchProps={{
                  name: item.labelKey,
                }}
              />
            ))}
          </ElementCustomizeFieldsGroup>
        ))}
      </Stack>
    </Stack>
  );
}
