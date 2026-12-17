/*
  /saved and /bookmarks under the Ink switch (docs/redesign/05 §12): under
  Ink, /saved is the one Saved page and /bookmarks opens its Problems tab
  (keeping the query); in today's look /saved goes to /bookmarks.
*/
import { lazy } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useInk } from '@/lib/ink'
import { fromBookmarks } from './saved'

const SavedPageInk = lazy(() => import('./SavedPageInk'))
const BookmarksPage = lazy(() => import('@/pages/BookmarksPage'))

export function SavedRoute() {
  const { search } = useLocation()
  if (!useInk()) return <Navigate to={`/bookmarks${search}`} replace />
  return <SavedPageInk />
}

export function BookmarksRoute() {
  const { search } = useLocation()
  if (useInk()) return <Navigate to={fromBookmarks(search)} replace />
  return <BookmarksPage />
}
