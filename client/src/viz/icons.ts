/*
  The pictures a scene's `icon` element may show: Lucide's outlines (ISC), one
  per name in schema.ts VIZ_ICONS. Only these are bundled.
*/
import {
  AppWindow, Baby, BatteryMedium, Bed, Bell, Book, Bug, Building2, Bus, Camera,
  Car, CircleParking, Clapperboard, Clock, Cloud, Coffee, Cog, Container, CookingPot, Copy,
  Cpu, CreditCard, Database, DoorClosed, DoorOpen, Download, Factory, FileCode, FileText, Flag,
  Folder, Gamepad2, Ghost, Globe, Hand, HardDrive, HeartPulse, Hourglass, Image, KeyRound,
  Keyboard, Landmark, Laptop, Layers, Library, ListOrdered, Lock, LockOpen, Mail, Map,
  MapPin, Medal, MemoryStick, MessageCircle, Monitor, Mouse, Music, NotebookPen, Package, Pen,
  Plane, Power, Printer, Refrigerator, Route, Search, Server, Shield, ShoppingCart, Smartphone,
  SquareTerminal, Stamp, Store, Ticket, Timer, TrainFront, Trash2, Truck, Upload, Usb,
  User, Users, Utensils, Volume2, Warehouse, Wifi,
  Lightbulb, Fan, Thermometer, ToggleRight, Gauge, WashingMachine, Calculator, SatelliteDish, Scale, CloudRain, Sun, Mic, Armchair, Vote, Watch, RadioTower, Palette, Ruler,
  type LucideIcon,
} from '@/components/icon/lucide'
import type { VizIconName } from './schema'

export const VIZ_ICON: Record<VizIconName, LucideIcon> = {
  laptop: Laptop, phone: Smartphone, desktop: Monitor, server: Server, cpu: Cpu, memory: MemoryStick,
  disk: HardDrive, usb: Usb, printer: Printer, keyboard: Keyboard, mouse: Mouse, camera: Camera,
  speaker: Volume2, network: Wifi, globe: Globe, cloud: Cloud, clock: Clock, timer: Timer,
  hourglass: Hourglass, user: User, users: Users, file: FileText, folder: Folder, code: FileCode,
  terminal: SquareTerminal, browser: AppWindow, music: Music, video: Clapperboard, game: Gamepad2, mail: Mail,
  chat: MessageCircle, photo: Image, download: Download, upload: Upload, trash: Trash2, copy: Copy,
  search: Search, lock: Lock, unlock: LockOpen, key: KeyRound, shield: Shield, bell: Bell,
  battery: BatteryMedium, bug: Bug, power: Power, gear: Cog, database: Database, container: Container,
  box: Package, layers: Layers, bank: Landmark, card: CreditCard, cart: ShoppingCart, shop: Store,
  ticket: Ticket, bus: Bus, car: Car, truck: Truck, train: TrainFront, plane: Plane,
  road: Route, parking: CircleParking, building: Building2, warehouse: Warehouse, door: DoorOpen, doorclosed: DoorClosed,
  bed: Bed, kitchen: CookingPot, food: Utensils, coffee: Coffee, fridge: Refrigerator, book: Book,
  library: Library, notebook: NotebookPen, pen: Pen, map: Map, pin: MapPin, heart: HeartPulse,
  factory: Factory, medal: Medal, hand: Hand, baby: Baby, ghost: Ghost, flag: Flag,
  stamp: Stamp, list: ListOrdered,
  bulb: Lightbulb, fan: Fan, thermometer: Thermometer, toggle: ToggleRight, gauge: Gauge, washer: WashingMachine,
  calculator: Calculator, satellite: SatelliteDish, scale: Scale, rain: CloudRain, sun: Sun, microphone: Mic,
  seat: Armchair, vote: Vote, watch: Watch, radio: RadioTower, palette: Palette, ruler: Ruler,
}
