/*
  Adapter: reading tar archives (modern-tar 0.8, MIT): ustar with its long-path
  prefix, pax and GNU long names, from a stream. The Project map unpacks a
  public GitHub project with it (engines/map/repo.ts).
*/
export { unpackTar } from 'modern-tar'
