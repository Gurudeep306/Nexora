/* The subject and skill pages' loading shape (03 §D0 States): the header, its tabs and three chapter bars. */
import { PageWait } from '@/components/page/Loading'
import { PageHeaderSkeleton } from '@/components/page/PageHeader'
import { ChapterFoldSkeleton } from '@/components/learn-kit'

export function SubjectSkeleton() {
  return (
    <div className="tpl tpl-book sj" aria-busy="true">
      <PageWait label="Loading the course" />
      <PageHeaderSkeleton tabs />
      <ChapterFoldSkeleton />
    </div>
  )
}
