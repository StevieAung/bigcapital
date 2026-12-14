import { Classes } from '@blueprintjs/core';
import React from 'react';
import intl from 'react-intl-universal';
import { StripeIntegrationEditBoot } from './StripeIntegrationEditBoot';
import { StripeIntegrationEditForm } from './StripeIntegrationEditForm';
import {
  StripeIntegrationEditFormContent,
  StripeIntegrationEditFormFooter,
} from './StripeIntegrationEditFormContent';
import { DrawerBody, DrawerHeaderContent } from '@/components';

/** Renders stripe integration edit content using the active interface language. */
export function StripeIntegrationEditContent() {
  return (
    <>
      <DrawerHeaderContent title={intl.get('common.edit_stripe_integration')} />

      <StripeIntegrationEditBoot>
        <StripeIntegrationEditForm>
          <DrawerBody>
            <StripeIntegrationEditFormContent />
          </DrawerBody>

          <div className={Classes.DRAWER_FOOTER}>
            <StripeIntegrationEditFormFooter />
          </div>
        </StripeIntegrationEditForm>
      </StripeIntegrationEditBoot>
    </>
  );
}
