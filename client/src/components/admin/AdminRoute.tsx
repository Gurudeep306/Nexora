import { lazy, type ReactNode } from 'react'
import { LoadingBlock } from '@/components/ui'
import { useSite } from '@/context/SiteContext'
import { pageLoaders } from '@/routes'

const AdminPage = lazy(pageLoaders.AdminPage)
const AuthorProblemPage = lazy(pageLoaders.AuthorProblemPage)
const EngineeringPrototypePage = lazy(pageLoaders.EngineeringPrototypePage)
const EngineeringGalleryPage = lazy(pageLoaders.EngineeringGalleryPage)
const EngineeringPreviewPage = lazy(pageLoaders.EngineeringPreviewPage)
const NotFoundPage = lazy(pageLoaders.NotFoundPage)

/**
 * /admin. To anyone without an admin permission (or the owner previewing as a
 * member) this is the ordinary 404 page — nothing hints that a panel exists,
 * and the admin chunk is never downloaded: the permission check runs before
 * the lazy import. The server answers its API with 404 too.
 */
export function AdminRoute() {
  const { status, loading, isStaff } = useSite()
  if (loading && !status) {
    return (
      <div className="py-8" aria-busy="true">
        <LoadingBlock rows={6} />
      </div>
    )
  }
  if (!isStaff) return <NotFoundPage />
  return <AdminPage />
}

/** /admin/problems/:id — write a coding problem. Same rule as /admin (the API asks for the Problems permission). */
export function AuthorRoute() {
  const { status, loading, isStaff } = useSite()
  if (loading && !status) {
    return (
      <div className="py-8" aria-busy="true">
        <LoadingBlock rows={6} />
      </div>
    )
  }
  if (!isStaff) return <NotFoundPage />
  return <AuthorProblemPage />
}

/**
 * /engineering-prototype — Nexora Engineering's design prototype (phase P28),
 * staff only until the owner approves it; removed after P30 builds the real
 * pages. Same rule as /admin: everyone else sees the 404 page and never
 * downloads the chunk.
 */
export function EngineeringPrototypeRoute() {
  const { status, loading, isStaff } = useSite()
  if (loading && !status) {
    return (
      <div className="py-8" aria-busy="true">
        <LoadingBlock rows={6} />
      </div>
    )
  }
  if (!isStaff) return <NotFoundPage />
  return <EngineeringPrototypePage />
}

/** /engineering-gallery: the engineering course's view gallery (P06). Staff only; to anyone else the ordinary 404 page. */
export function EngineeringGalleryRoute() {
  const { status, loading, isStaff } = useSite()
  if (loading && !status) {
    return (
      <div className="py-8" aria-busy="true">
        <LoadingBlock rows={6} />
      </div>
    )
  }
  if (!isStaff) return <NotFoundPage />
  return <EngineeringGalleryPage />
}

/** The lesson player on the fixture lesson, before any lesson is published (P08). Staff only. */
export function EngineeringPreviewRoute() {
  const { status, loading, isStaff } = useSite()
  if (loading && !status) {
    return (
      <div className="py-8" aria-busy="true">
        <LoadingBlock rows={6} />
      </div>
    )
  }
  if (!isStaff) return <NotFoundPage />
  return <EngineeringPreviewPage />
}

/** The Engineering studio and Engineering design (App.tsx, only where config/labs.ts opens them): staff only, else the 404 page. */
export function LabRoute({ children }: { children: ReactNode }) {
  const { status, loading, isStaff } = useSite()
  if (loading && !status) {
    return (
      <div className="py-8" aria-busy="true">
        <LoadingBlock rows={6} />
      </div>
    )
  }
  if (!isStaff) return <NotFoundPage />
  return children
}
