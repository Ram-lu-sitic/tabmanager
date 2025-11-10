/**
 * Split View Type Definitions
 */

export interface SplitViewTab {
  id: string
  type: 'splitview'
  name?: string
  pinned: boolean
  orientation: 'vertical'
  tabs: string[]
  sizes: number[]
  timestamp: number
}
