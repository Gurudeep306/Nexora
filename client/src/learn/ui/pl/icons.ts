import {
  AlarmClock, Archive, ArrowLeftRight, Backpack, Bell, BookOpen, Box, Boxes, Bus, Calculator, Calendar, Car, CircleCheck, CircleDot, CircleHelp, Clipboard, ClipboardCheck, ClipboardList, Clock, Coffee, Coins, Copy, CreditCard, Cpu,
  DoorOpen, Droplets, Eye, Factory, FileText, Files, Filter, Flag, Folder, Footprints, Gauge, Gift, GitBranch, GitFork, Grid3x3, Hammer, Hand, Hash, House, IdCard, IndianRupee, Inbox, Key, Keyboard, Landmark, Languages, Layers,
  Library, Lightbulb, Link, List, ListChecks, ListOrdered, Lock, Mail, Map as MapIcon, MapPin, Megaphone, MessageCircle, Minus, Moon, Package, PackageOpen, Pencil, Phone, Pin, Plug, Plus, Printer, Puzzle, Receipt, Recycle, Repeat, Rocket,
  RotateCcw, Route, Ruler, Scale, Scissors, Search, Send, Settings, Shield, ShoppingBag, ShoppingCart, Shuffle, SkipForward, Sparkles, Split, Square, Star, Stamp, StickyNote, Store, Sun, Table2, Tag, Target, Thermometer, Ticket, Timer, ToggleLeft,
  Train, Trash2, TrafficCone, Trophy, Truck, Type, Umbrella, Undo2, User, Users, Utensils, Wallet, Warehouse, Wrench, X, type LucideIcon,
} from '@/components/icon/lucide'

/** The everyday things a page's opening picture may show (`start.like`), by name. Each one stands for the thing beside it, never for decoration. */
export const LIKE_ICONS: Record<string, LucideIcon> = {
  alarm: AlarmClock, archive: Archive, swap: ArrowLeftRight, backpack: Backpack, bell: Bell, book: BookOpen, box: Box, boxes: Boxes, bus: Bus, calculator: Calculator, calendar: Calendar, car: Car, tick: CircleCheck, dot: CircleDot, question: CircleHelp,
  clipboard: Clipboard, checked: ClipboardCheck, form: ClipboardList, clock: Clock, cup: Coffee, coins: Coins, copy: Copy, card: CreditCard, chip: Cpu, door: DoorOpen, water: Droplets, eye: Eye, factory: Factory, page: FileText, pages: Files, filter: Filter,
  flag: Flag, folder: Folder, steps: Footprints, gauge: Gauge, gift: Gift, branch: GitBranch, fork: GitFork, grid: Grid3x3, hammer: Hammer, hand: Hand, number: Hash, house: House, id: IdCard, rupee: IndianRupee, inbox: Inbox, key: Key, keyboard: Keyboard,
  bank: Landmark, languages: Languages, layers: Layers, library: Library, bulb: Lightbulb, link: Link, list: List, checklist: ListChecks, ordered: ListOrdered, lock: Lock, mail: Mail, map: MapIcon, place: MapPin, loud: Megaphone, message: MessageCircle, minus: Minus,
  moon: Moon, parcel: Package, opened: PackageOpen, pencil: Pencil, phone: Phone, pin: Pin, plug: Plug, plus: Plus, printer: Printer, puzzle: Puzzle, receipt: Receipt, recycle: Recycle, repeat: Repeat, rocket: Rocket, again: RotateCcw, route: Route, ruler: Ruler,
  scale: Scale, scissors: Scissors, search: Search, send: Send, settings: Settings, shield: Shield, bag: ShoppingBag, cart: ShoppingCart, shuffle: Shuffle, skip: SkipForward, sparkles: Sparkles, split: Split, square: Square, star: Star, stamp: Stamp, note: StickyNote, shop: Store,
  sun: Sun, table: Table2, tag: Tag, target: Target, thermometer: Thermometer, ticket: Ticket, timer: Timer, switch: ToggleLeft, train: Train, bin: Trash2, cone: TrafficCone, trophy: Trophy, truck: Truck, letters: Type, umbrella: Umbrella, undo: Undo2, person: User, people: Users,
  food: Utensils, wallet: Wallet, warehouse: Warehouse, wrench: Wrench, cross: X,
}
