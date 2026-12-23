/*
  /saved is the one Saved page; /bookmarks opens its Problems tab, keeping
  the query (docs/redesign/05 §12). One look since phase 13b.
*/
import { Navigate, useLocation } from 'react-router-dom'
import { pageLazy } from '@/lib/pageLazy'
import { fromBookmarks } from './saved'

const SavedPageInk = pageLazy(() => import('./SavedPageInk'))

export function SavedRoute() {
  return <SavedPageInk />
}

export function BookmarksRoute() {
  const { search } = useLocation()
  return <Navigate to={fromBookmarks(search)} replace />
}
