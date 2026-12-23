/*
  The builders' own pages: the AI lab (/ai-lab), the kit gallery (/kit), the
  Engineering studio, design, preview, gallery and prototype
  (/engineering-<name>), and the Motion lab (/motion-lab).

  Off the website (owner's choice, 2026-12-21): the live site has no menu
  item, search result, address or download for them, for staff too; their
  addresses show the ordinary 404 page. Nothing is deleted. They stay open in
  development (npm run client:dev) and in a build made with VITE_LABS=1,
  which the browser checks in CI use to picture the kit and play the lessons.
*/
import { lazy } from 'react'

const LABS_OPEN = import.meta.env.DEV || import.meta.env.VITE_LABS === '1'

/** Null on the live site, where the build leaves their files out too. */
export const AiLabPage = LABS_OPEN ? lazy(() => import('@/pages/AiLabPage')) : null
export const KitPage = LABS_OPEN ? lazy(() => import('@/pages/kit/KitPage')) : null
export const EngineeringStudioPage = LABS_OPEN ? lazy(() => import('@/pages/engineering/Studio')) : null
export const EngineeringDesignPage = LABS_OPEN ? lazy(() => import('@/pages/engineering/design/DesignStudioPage')) : null
export const EngineeringPrototypePage = LABS_OPEN ? lazy(() => import('@/pages/engineering/prototype/EngineeringPrototypePage')) : null
export const EngineeringGalleryPage = LABS_OPEN ? lazy(() => import('@/pages/engineering/gallery/EngineeringGalleryPage')) : null
export const EngineeringPreviewPage = LABS_OPEN ? lazy(() => import('@/pages/engineering/preview/EngineeringPreviewPage')) : null
export const MotionLab = LABS_OPEN ? lazy(() => import('@/pages/motion/MotionLab')) : null
