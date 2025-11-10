/**
 * TabHeader Component - Functional & Declarative
 * Horizontal list of tabs with scroll support
 */

import { type FC, memo } from 'react'
import { Tab } from '../Tab'
import { TabHeaderMenu } from './TabHeaderMenu'
import type { TabHeaderProps } from './types'
import { useTabHeaderLogic } from './useTabHeaderLogic'
import './TabHeader.css'

export const TabHeader: FC<TabHeaderProps> = memo(
  ({ className = '', showNewTabButton = true, onNewTab, enableDragDrop = false }) => {
    const {
      tabs,
      activeTabId,
      handleTabClick,
      handleTabClose,
      handleTabPin,
      handleTabUnpin,
      isScrollable,
    } = useTabHeaderLogic()

    const headerClasses = ['tab-header', isScrollable && 'tab-header--scrollable', className]
      .filter(Boolean)
      .join(' ')

    return (
      <div className={headerClasses}>
        <div className="tab-header__tabs" role="tablist">
          {tabs.map((tab) => (
            <div key={tab.id} data-tab-id={tab.id} className="tab-header__tab-wrapper">
              <Tab
                tab={tab}
                isActive={tab.id === activeTabId}
                onClick={handleTabClick}
                onClose={handleTabClose}
                onPin={handleTabPin}
                onUnpin={handleTabUnpin}
                draggable={enableDragDrop}
              />
            </div>
          ))}
        </div>

        {showNewTabButton && <TabHeaderMenu onNewTab={onNewTab} />}
      </div>
    )
  }
)

TabHeader.displayName = 'TabHeader'
