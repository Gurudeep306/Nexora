/* Models from files, loaded once and shared. Their shapes are packed with meshopt (scripts/coa/live-pack.sh). */
import { TextureLoader } from 'three'
import type { Group } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
// Pictures come as plain images. three's own way fetches them from a blob address, which a strict page policy refuses.
loader.register((parser) => {
  parser.textureLoader = new TextureLoader(parser.options.manager)
  return { name: 'plain-images' }
})
const all = new Map<string, Promise<Group>>()

export function model(url: string): Promise<Group> {
  let p = all.get(url)
  if (!p) {
    p = loader.loadAsync(url).then((g) => g.scene as unknown as Group)
    // A model that did not come is asked for again the next time.
    p.catch(() => all.delete(url))
    all.set(url, p)
  }
  return p
}
