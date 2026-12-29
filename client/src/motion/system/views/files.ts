/* Nexora Motion, system: files, disks, devices, and who may use them. Every rule in ../rules/ is tried against a second engine (tests/system-rules.test.js). */
import { view, type Views } from '../../compiler/view.ts'
import { controls as allocControls, tell as alloc, type Told as Kept } from '../files/alloc.ts'
import { controls as armControls, tell as arm, type Told as Moved } from '../files/arm.ts'
import { controls as crashControls, tell as crash, type Told as Failed } from '../files/crash.ts'
import { controls as deviceControls, tell as device, type Told as Fetched } from '../files/device.ts'
import { controls as inodeControls, tell as inode, type Told as Reached } from '../files/inode.ts'
import { controls as openControls, tell as open, type Told as Opened } from '../files/open.ts'
import { controls as raidControls, tell as raid, type Told as Spread } from '../files/raid.ts'
import { controls as rightsControls, tell as rights, type Told as Allowed } from '../files/rights.ts'

export const views: Views = {
  /** Names, descriptors and open files that lead to one inode. */
  open: view<Opened>({ controls: openControls, make: open }),
  /** Trips to the disk for one block, with four ways to keep a file. */
  alloc: view<Kept>({ controls: allocControls, make: alloc }),
  /** From an inode to a block. */
  inode: view<Reached>({ controls: inodeControls, make: inode }),
  /** The arm of the drive under six rules. */
  arm: view<Moved>({ controls: armControls, make: arm }),
  /** Polling, interrupts and DMA on one clock. */
  device: view<Fetched>({ controls: deviceControls, make: device }),
  /** Drives that die, and what is left. */
  raid: view<Spread>({ controls: raidControls, make: raid }),
  /** A power failure between two writes. */
  crash: view<Failed>({ controls: crashControls, make: crash }),
  /** The access matrix, whole, by columns and by rows. */
  rights: view<Allowed>({ controls: rightsControls, make: rights }),
}
