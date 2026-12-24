import classNames from 'classnames';
import React from 'react';
import { BrandLogo } from '@/components/Icons/BrandLogo';

import '@/style/components/BigcapitalLoading.scss';

interface BigcapitalLoadingProps {
  className?: string;
}

/**
 * Renders the SupaCart Finance logo splash/loading indicator.
 */
export default function BigcapitalLoading({
  className,
}: BigcapitalLoadingProps) {
  return (
    <div className={classNames('bigcapital-loading', className)}>
      <div className="center">
        <BrandLogo variant="full" size={40} className="bigcapital-logo" />
      </div>
    </div>
  );
}
