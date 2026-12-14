import { Menu, Popover, MenuItem, Classes } from '@blueprintjs/core';
import React from 'react';
import intl from 'react-intl-universal';
import { useHistory } from 'react-router-dom';
import { useDashboardBreadcrumbs } from './useDashboardBreadcrumbs';

/** Renders dashboard breadcrumbs using the active interface language. */
function DashboardBreadcrumbs() {
  const history = useHistory();
  const breadcrumbs = useDashboardBreadcrumbs();

  return (
    <Popover
      placement="bottom-start"
      content={
        <Menu>
          {breadcrumbs.map(({ breadcrumb, match }) => (
            <MenuItem
              key={match.url}
              icon={'folder-close'}
              text={breadcrumb}
              onClick={() => history.push(match.url)}
            />
          ))}
        </Menu>
      }
    >
      <button
        type="button"
        aria-label={intl.get('common.breadcrumbs')}
        className={Classes.BREADCRUMBS_COLLAPSED}
      />
    </Popover>
  );
}

export default DashboardBreadcrumbs;
