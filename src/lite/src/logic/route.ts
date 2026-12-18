import { ViewName } from '@/types'

/* H5 视图路径：无 hash 的 REST 风格路径，深链直达对应视图 */
export const VIEW_PATHS: Record<ViewName, string> = {
  home: '/',
  quiz: '/practice',
  result: '/result',
  wrong: '/wrong',
  stats: '/stats',
  settings: '/settings'
}

const PATH_VIEWS: Record<string, ViewName> = {
  '/': 'home',
  '/practice': 'quiz',
  '/result': 'result',
  '/wrong': 'wrong',
  '/stats': 'stats',
  '/settings': 'settings'
}

function hasBrowserHistory(): boolean {
  return typeof window !== 'undefined' && typeof window.history !== 'undefined' && typeof window.location !== 'undefined'
}

export function pathForView(view: ViewName): string {
  return VIEW_PATHS[view] || '/'
}

export function viewForPath(pathname: string): ViewName {
  const clean = pathname.replace(/\/+$/, '') || '/'
  return PATH_VIEWS[clean] || 'home'
}

/* 启动时从地址栏还原视图；答题/结果没有会话态，直接回落工作台并修正地址 */
export function initialView(): ViewName {
  if (!hasBrowserHistory()) return 'home'
  const view = viewForPath(window.location.pathname)
  if (view === 'quiz' || view === 'result') {
    replaceViewUrl('home')
    return 'home'
  }
  return view
}

export function syncViewUrl(view: ViewName, replace = false): void {
  if (!hasBrowserHistory()) return
  const target = pathForView(view)
  if (window.location.pathname === target) return
  try {
    window.history[replace ? 'replaceState' : 'pushState']({ view }, '', target)
  } catch (e) {
    /* ignore */
  }
}

export function replaceViewUrl(view: ViewName): void {
  syncViewUrl(view, true)
}

export function currentViewFromLocation(): ViewName {
  if (!hasBrowserHistory()) return 'home'
  return viewForPath(window.location.pathname)
}
