/*
  The actor icons the prototype uses. They are the same as the course's visual
  grammar (VISUALS.md §2: one fixed icon per kind of actor), which phase P01
  adds as client/src/engineering/views/grammar.ts. This branch starts from
  main, where that file is not merged yet; once it is, the prototype imports
  it instead of this copy.
*/
import { AppWindow, Boxes, Database, FileCode, ListOrdered, MemoryStick, Server, type LucideIcon } from 'lucide-react'

export type ActorKind = 'browser' | 'server' | 'cache' | 'database' | 'queue' | 'file' | 'service'

export const ACTORS: Record<ActorKind, { icon: LucideIcon }> = {
  browser: { icon: AppWindow },
  server: { icon: Server },
  cache: { icon: MemoryStick },
  database: { icon: Database },
  queue: { icon: ListOrdered },
  file: { icon: FileCode },
  service: { icon: Boxes },
}
