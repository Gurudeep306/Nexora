# How computers evolved: outline of the extra part of COA

Chapters 13 to 18 of `coa`, after the GATE syllabus. Nothing here is asked in GATE: every lesson has `scope: beyond`, and the
course says so. Chapters 1 to 12, the figure kind `computer` and the shared parts belong to the base of the course.

**What the owner asked for (2026-12-28)**

- "Starting from basic architecture of computer, how it evolved slowly. I want to show each part."
- "How computers evolved and what is the current state … how advanced we went from that small part to the very huge part."
- "To know how today's computer works, what CPU is, what GPU is, etc., using visual representation."
- Very visual, from scratch to the top, with animations and pictures the reader can work with.

## The thread through all lessons

1. **Every step is an answer.** A machine is shown because the one before it hit a wall. Each lesson opens with that wall, in numbers, and
   ends with the next one. No list of dates and names.
2. **One job, every machine.** "Add a million numbers" is given to each generation, and the reader sees the time fall: 9 days 6 h on the
   relays of the Z3, 3 min 20 s on ENIAC, and so on. The times are worked out from published speeds, never typed.
3. **The same five parts.** Input, memory, control, arithmetic, output. They are found again in every machine, in one place and one colour,
   from Babbage's mill and store to a laptop chip.
4. **Real machines run.** The first program of 1948 runs instruction by instruction, a triangle becomes pixels, a grid of multipliers
   multiplies. The rules are in `client/src/motion/computer/beyond/rules/`, tested by `tests/computer-beyond.test.js`.

It uses what chapters 1 and 2 teach (switch, gate, adder, latch, memory, clock, fetch and execute) and what the GATE chapters teach
(pipeline, cache, I/O) with a link, and does not teach it again.

## Chapters

| # | Folder | Views file | Lessons | The question it answers |
|---|---|---|---|---|
| 13 | `13-how-computers-evolved` | `evolution.ts` | 6 | How did we get from gears to a chip? |
| 14 | `14-inside-todays-cpu` | `modern.ts` | 7 | Clocks stopped rising in 2005. Why are CPUs still getting faster? |
| 15 | `15-inside-a-gpu` | `gpu.ts` | 6 | Why does a computer need a second kind of processor? |
| 16 | `16-memory-today` | `today.ts` | 4 | Why does a fast processor still wait? |
| 17 | `17-how-a-chip-is-made` | `chipmaking.ts` | 3 | How do you build billions of switches? |
| 18 | `18-todays-computer` | `today.ts` | 6 | What happens in my laptop, from the power button to the picture? |
| | **Total** | | **32** | |

## Lessons

**Figure** is the main picture or animation, **Hands** is what the reader does with it. Every lesson has more, smaller figures beside these.

### Chapter 13: How computers evolved

| Lesson | Slug | The wall, and the answer | Figure | Hands |
|---|---|---|---|---|
| 1 | `gears-to-switches` | A person adds slowly and makes mistakes. A machine needs something that can stand in two or ten states: a gear, a relay, a valve | One addition in a gear wheel with its carry, in relays and in valves; then the race of a million additions, on a scale that shows days beside seconds | Turn the wheels past 9; choose the size of the job |
| 2 | `stored-program` | ENIAC adds in 200 µs, but a new problem means days of cables and switches. Put the program in the memory | Cables pulled and set again, then the same change made by writing words; the Baby runs the first program of 1948 on its real 32 words | Choose the number whose highest factor it finds; step; change a word and see what breaks |
| 3 | `valve-to-chip` | 18,000 valves get hot, use 150 kW and fail. The transistor, then the integrated circuit, then doubling | The same switch as valve, transistor and pattern on a chip, to scale; the number of transistors from 1971 to today on a scale of powers of ten | Pull the year; pick two chips and read the time for one doubling |
| 4 | `memory-evolves` | The processor is fast, the memory forgets or crawls. Tubes, magnetic rings, then one capacitor for each bit | A plane of rings: half a current on two wires, one ring flips, and reading destroys what it reads | Click any ring to read or write it; leave out the write-back |
| 5 | `cpu-on-a-chip` | Every computer needs its own software and a cabinet of parts. One architecture for a family (System/360), then a whole CPU on one chip (4004) | The five parts of a room-sized machine move together until they fit on one chip; one program runs on a small and a large model | Swap the machine under the program |
| 6 | `the-power-wall` | Smaller was faster and no hotter, for thirty years. Then the voltage could not fall any more | Each step of shrinking: size, voltage, clock, heat; then the voltage sticks and the heat doubles | Choose the step at which the voltage sticks; hold the clock or let it run |

### Chapter 14: Inside today's CPU

| Lesson | Slug | The wall, and the answer | Figure | Hands |
|---|---|---|---|---|
| 1 | `many-at-once` | A pipeline finishes at most one instruction a cycle. Make it wide | The same ten instructions one by one, in a pipeline, and two or four wide, above each other on one clock | Width; order of the program |
| 2 | `out-of-order` | One slow load stops everything behind it. Run what is ready, finish in order | Instructions wait in a window, overtake, and leave in the order of the program | Window size; make the load slow; edit the needs |
| 3 | `guessing-ahead` | At each branch the core does not know what comes next. It guesses, and is usually right | A counter and a history learn a pattern of a loop; wrong work is thrown away | Type a pattern and beat the predictor; what Spectre does with thrown-away work |
| 4 | `vectors` | The same sum for millions of pixels, each with its own instruction. One instruction, many numbers | A photo made brighter pixel by pixel, then eight at a time | Width of the vector; data that does not fit |
| 5 | `many-cores` | One core cannot be made faster cheaply. Two cores, and then they must agree about memory | One line in three caches, with its state (MESI) and the messages; two counters that share a line and slow each other down | Read and write from any core |
| 6 | `big-and-small-cores` | A phone sleeps most of the day. Fast cores for work, small ones for waiting, two threads on one core | Tasks land on big and small cores while time and energy are counted | Give the tasks; compare all-big, all-small and mixed |
| 7 | `many-kinds-of-parallel` | “Parallel” means very different machines. Three questions sort them: how many instructions, how many ways to memory, whose memory | Flynn's four classes; one way to memory or two; four pieces of data in the memories of two processors | Choose the class; move the pieces and see the time |

### Chapter 15: Inside a GPU

| Lesson | Slug | The wall, and the answer | Figure | Hands |
|---|---|---|---|---|
| 1 | `triangle-to-pixels` | A full-HD screen has 2,073,600 pixels, 60 times a second. All need the same small sum | A triangle is placed, cut into pixels, coloured and hidden behind another | Pull the corners; the same rule colours the pixels |
| 2 | `fixed-to-programmable` | Hard-wired stages can only do what they were built for. Small programs, then one kind of core for all of it | The stages of 1999 with idle units, then one pool of cores that takes any work | Change the scene and see units idle, then not |
| 3 | `lanes-and-warps` | Thousands of cores each with its own control would be mostly control. One instruction for 32 lanes | A CPU and a GPU on the same area: where the area goes; then a warp steps through a program | Number of lanes and warps; long memory waits hidden by other warps |
| 4 | `when-lanes-disagree` | An `if` sends lanes two ways. Both ways are walked | Lanes go dark and light; the share of useful work is counted | Write which lanes say yes; sort the data first |
| 5 | `ai-and-matrices` | A neural network is mostly multiply and add. A grid of multipliers | A small network recognises a shape; its sum runs through a grid of cells | Change inputs and weights; count the ticks against one multiplier |
| 6 | `cpu-gpu-or-npu` | Three processors in one laptop. Who gets which work, and what the way there costs | One job on each, with the copying drawn to scale | Choose the job and its size; find where the GPU starts to win |

### Chapter 16: Memory today

| Lesson | Slug | The wall, and the answer | Figure | Hands |
|---|---|---|---|---|
| 1 | `dram-today` | A capacitor leaks and a row opens slowly. Rows, banks, bursts, refresh; DDR, LPDDR, HBM | A read in a chip: row to the buffer, column out, row back | Two address patterns: the same row, or a new one each time |
| 2 | `the-cost-of-moving` | Reading a number from DRAM costs 6,400 times the energy of adding it. So keep it near | Energy as areas, to scale: an addition beside a read of DRAM | Order two loops over a matrix and see the energy |
| 3 | `flash-and-ssd` | Memory forgets without power. Charge in a trap, and blocks that must be erased whole | Pages written, moved and erased while the SSD keeps the same numbers outside | Overwrite one file again and again; wear with and without spreading |
| 4 | `when-memory-fails` | Bits fall over and drives die without a warning. A few bits that depend on all others find the fault, and repair it | A letter with five check bits whose red checks spell the wrong place; what one small change costs in a RAID | Let bits fall over; pull drives out of a case and read the word that is worked out again by XOR |

### Chapter 17: How a chip is made

| Lesson | Slug | The wall, and the answer | Figure | Hands |
|---|---|---|---|---|
| 1 | `transistor-today` | Below some length a flat gate no longer closes. Hold the channel on three sides, then on all four | Planar, fin and nanosheet in 3D, with the current through them | Turn it; close the gate; shorten the channel |
| 2 | `sand-to-chip` | No tool can place billions of parts. Print them all at once with light | Resist, light through a mask, develop, etch, fill, polish, again for each layer | Step the layers; a shifted mask and what it breaks; defects and yield |
| 3 | `chiplets` | A large chip is likely to have a fault. Several small ones in one package, side by side and on top of each other | The same defects on a wafer of large and of small chips | Size of the chip and defects; the share that works |

### Chapter 18: Today's computer

| Lesson | Slug | What it shows | Figure | Hands |
|---|---|---|---|---|
| 1 | `open-a-laptop` | Every part of a laptop and its job | **The big one: from the laptop to one transistor in one zoom**, 3D: laptop, board, package, chip, core, adder, gate, transistor, with the size at each stop | Turn it, take parts out, tap a part, travel in and out |
| 2 | `system-on-a-chip` | Why CPU, GPU, NPU, media and memory control share one chip | The floor of a chip; an app lights the blocks it uses | Choose an app |
| 3 | `power-button` | From no power to the desktop | Each stage wakes the next: firmware, memory, loader, kernel | Break one stage and see where it stops |
| 4 | `key-to-pixel` | One key press through every part of the machine | The way of the letter with the time at each part | Refresh rate and load; where the delay is |
| 5 | `phone-to-supercomputer` | The same five parts in a watch, phone, laptop, server and supercomputer | The parts side by side with their numbers | Choose two machines to compare |
| 6 | `the-whole-story` | From gears to today in one scene, and what comes next | 14 acts, one from each step above, with the job of a million numbers running through | Open any act |

## Facts and their sources

A number is used in a lesson only if it stands here. Where sources differ, the lesson says "about". "Today" is dated in the text ("in 2026").

| Key | Fact | Source |
|---|---|---|
| `pascal` | Pascal's adding machine, begun 1642, for his father's tax work: wheels that carry | [Computer History Museum](https://www.computerhistory.org/revolution/calculators/1/47), [Wikipedia](https://en.wikipedia.org/wiki/Pascaline) |
| `faults` | ENIAC lost about one valve every day or two; finding one came down to about 15 minutes | [Computer History Museum](https://www.computerhistory.org/revolution/birth-of-the-computer/4/78/325) |
| `refresh` | DDR and DDR2: every cell within 64 ms | [Wikipedia](https://en.wikipedia.org/wiki/RAM_refresh) |
| `m30` | System/360 Model 30: 8 bits at a time inside, 32-bit instructions made by microcode | [Wikipedia](https://en.wikipedia.org/wiki/IBM_System/360_Model_30) |
| `4ghz` | November 2004: Intel gives up the 4 GHz Pentium 4 after the 3.8 GHz one, which was hot already | [Computerworld](https://www.computerworld.com/article/1711338/intel-reaches-pentium-4-speed-limit-at-3-8-ghz.html) |
| `babbage` | Analytical Engine, conceived 1834: store and mill apart, punched cards, looping and conditional branching. Never finished | [Computer History Museum](https://www.computerhistory.org/babbage/engines/) |
| `z3` | Z3, 12 May 1941: about 2,000 to 2,600 relays, 5 to 10 Hz, 64 words of 22 bits, addition 0.8 s, multiplication 3 s, no conditional branch | [zuse.zib.de](https://zuse.zib.de/z3), [Wikipedia](https://en.wikipedia.org/wiki/Z3_(computer)) |
| `mark1` | Harvard Mark I, used from 1944: 3 additions a second, multiplication 6 s, 72 numbers, about 5 tons | [CMU 15-292](https://www.cs.cmu.edu/~15292/assets/slides/05-ComputersInWWII.pdf) |
| `eniac` | ENIAC, completed 1945, shown February 1946: about 18,000 valves, 150 kW, 30 tons, 20 accumulators of ten digits, addition 200 µs. Set up with cables and switches, which could take days. Six women programmed it: Kathleen McNulty, Jean Jennings, Betty Snyder, Marlyn Wescoff, Frances Bilas, Ruth Lichterman | [Penn Engineering](https://www.engineering.upenn.edu/about/history-heritage/eniac/), [Wikipedia](https://en.wikipedia.org/wiki/ENIAC); the programmers worked from the wiring diagrams: [IEEE Spectrum](https://spectrum.ieee.org/eniac-woman-programmers) |
| `baby` | Manchester Baby, 21 June 1948: 32 words of 32 bits, 7 instructions, about 1.2 ms each; the highest factor of 2^18 took 52 minutes, about 2.1 million instructions | [University of Manchester](https://curation.cs.manchester.ac.uk/computer50/www.computer50.org/mark1/new.baby.html); listing: [Edinburgh HASE](https://homepages.inf.ed.ac.uk/rni/hase/models/mu_baby/index.html) |
| `silicon` | Transistor December 1947; integrated circuit 1958 (Kilby) and 1959 (Noyce); MOS transistor 1960; CMOS 1963; Moore 1965 | [CHM Silicon Engine](https://www.computerhistory.org/siliconengine/timeline) |
| `core` | Magnetic cores on Whirlwind, summer 1953: 32 × 32 × 16; 9 µs against about 25 µs for its tubes; a read destroys the value | [Wikipedia](https://en.wikipedia.org/wiki/Magnetic-core_memory) |
| `dram` | Intel 1103, 1970: 1,024 bits, 1 cent a bit | [CHM Storage Engine](https://www.computerhistory.org/storageengine/semiconductors-compete-with-magnetic-cores/) |
| `s360` | System/360, 7 April 1964: one compatible family, six models, a fiftyfold range, the 8-bit byte | [IBM](https://www.ibm.com/history/system-360) |
| `4004` | Intel 4004, November 1971: 2,300 transistors, lines of 10 µm, made for a Busicom calculator | [Intel](https://www.intel.com/content/www/us/en/history/museum-story-of-intel-4004.html) |
| `chips` | Transistor counts of the other chips | [Wikipedia](https://en.wikipedia.org/wiki/Transistor_count) |
| `dennard` | A step of 0.7: size, voltage and delay × 0.7, clock × 1.4, power of the area unchanged. Broke down around 2005 to 2007 | [Wikipedia](https://en.wikipedia.org/wiki/Dennard_scaling) |
| `m1` | Apple M1, 2020: 16 billion transistors on about 120 mm², 4 large and 4 small cores, 8 GPU cores, 16-core Neural Engine, memory in the same package | [Wikipedia](https://en.wikipedia.org/wiki/M1_chip), [Tom's Hardware](https://www.tomshardware.com/news/apple-m1-vs-apple-m14-floorplans) |
| `firestorm` | Apple M1 large core: 8 instructions a cycle, 14 execution units, over 600 operations under way (measured, not published by Apple) | [Dougall Johnson](https://dougallj.github.io/applecpu/firestorm.html) |
| `golden` | Intel Golden Cove, November 2021: decodes 6 instructions a cycle, reorder buffer of 512, 12 execution ports | [Wikipedia](https://en.wikipedia.org/wiki/Golden_Cove) |
| `wide` | CDC 6600, 1964: several units at once, one instruction started at a time. First superscalar microprocessors: i960CA 1989, Am29050 1990. IBM 360/91, 1966: Tomasulo's algorithm | [Wikipedia](https://en.wikipedia.org/wiki/Superscalar_processor), [Patterson and Hennessy](https://course.ccs.neu.edu/cs3650/ssl/TEXT-CD/Content/COD3e/CDSections/CD6.13.pdf) |
| `spectre` | Spectre, January 2018: almost every system affected, shown on Intel, AMD and ARM | [spectreattack.com](https://spectreattack.com/) |
| `simd` | MMX 64 bits (announced October 1996), SSE 128 bits 1999, AVX 256 bits 2011, AVX-512 | [TechSpot](https://www.techspot.com/article/2166-mmx-sse-avx-explained/) |
| `dual` | POWER4, 2001: first mainstream processor with two cores on one die. Pentium D and dual-core Opteron, 2005 | [IEEE Spectrum](https://spectrum.ieee.org/multicore-cpu-processor-proliferation) |
| `ecore` | M1 family: two small cores can do more than one large one for about a fifth of the power; about 4 W for four large cores (measured, approximate) | [Eclectic Light](https://eclecticlight.co/2022/01/03/power-frequency-management-how-m1-e-cores-win/) |
| `smt` | Hyper-threading, 2002: about 5% more area, 15 to 30% more speed, as Intel said | [Wikipedia](https://en.wikipedia.org/wiki/Hyper-threading) |
| `gpu` | GeForce 256, 1999: 17 million transistors, four pixel pipelines. GeForce 3, 2001: programmable. GeForce 8800, November 2006: 128 equal processors | [Wikipedia](https://en.wikipedia.org/wiki/GeForce_256), [NVIDIA Research](https://research.nvidia.com/sites/default/files/pubs/2007-02_How-GPUs-Work/04085637.pdf) |
| `warp` | A warp is 32 threads in lockstep; GeForce 8800 Ultra: 16 groups of 8, 12,288 threads | [CMU 18-742](https://www.cs.cmu.edu/~18742/lectures/21-gpu.pdf) |
| `tpu` | First TPU: 65,536 multipliers of 8 bits, 92 trillion operations a second | [Jouppi and others, 2017](https://arxiv.org/abs/1704.04760v1) |
| `energy` | At 45 nm: 32-bit add 0.1 pJ, 32-bit read of 8 KB SRAM 5 pJ, of DRAM 640 pJ | Horowitz, ISSCC 2014, as given by [MIT 6.5930](https://csg.csail.mit.edu/6.5930/lectures/L11-Advanced_Tech.pdf) |
| `n2` | TSMC N2, first with nanosheets, in volume production since the end of 2025 | [Tom's Hardware](https://www.tomshardware.com/tech-industry/semiconductors/tsmc-begins-quietly-volume-production-of-2nm-class-chips-first-gaa-transistor-for-tsmc-claims-up-to-15-percent-improvement-at-iso-power) |
| `panther` | Intel Panther Lake, January 2026: up to 4 large, 8 small and 4 low-power cores, up to 12 GPU cores, an NPU of up to 50 trillion operations a second, several tiles in one package | [Wikipedia](https://en.wikipedia.org/wiki/Panther_Lake_(microprocessor)) |
| `m5` | Apple M5, October 2025: up to 4 large and 6 small cores, 10 GPU cores, 16-core Neural Engine, 153 GB/s, up to 32 GB shared by all | [Apple](https://www.apple.com/newsroom/2025/10/apple-unleashes-m5-the-next-big-leap-in-ai-performance-for-apple-silicon/) |
| `rubin` | NVIDIA Rubin, 2026: 336 billion transistors on two large dies, 288 GB of HBM4 at up to 22 TB/s | [Digital Citizen](https://www.digitalcitizen.life/nvidia-rubin-gpu-packs-336-billion-transistors-and-targets-10-times-higher-agentic-ai-efficiency/) (to be checked against NVIDIA's own page before use) |
| `7800` | GeForce 7800 GTX, June 2005: 24 pixel pipelines, 8 vertex units, over 302 million transistors | [HotHardware](https://hothardware.com/reviews/nvidia-geforce-7800-gtx?page=2) |
| `8800` | GeForce 8800 Ultra: 128 processors in 16 groups of 8, 24 warps of 32 threads each, 12,288 threads | [Tesla paper](https://people.cs.umass.edu/~emery/classes/cmpsci691st/readings/Arch/gpu.pdf) |
| `5090` | GeForce RTX 5090, 2025: boost clock 2,407 MHz, 92.2 billion transistors, 750 mm², 170 × 128 = 21,760 lanes, 32 GB GDDR7, 1,792 GB/s, 575 W | [NVIDIA](https://images.nvidia.com/aem-dam/Solutions/geforce/blackwell/nvidia-rtx-blackwell-gpu-architecture.pdf) |
| `rubin2` | Rubin on the maker's page: 336 billion transistors, two compute dies, up to 288 GB HBM4, up to 22 TB/s | [NVIDIA](https://developer.nvidia.com/blog/inside-nvidia-rubin-gpu-architecture-powering-the-era-of-agentic-ai/) |
| `alexnet` | AlexNet, 2012: 60 million parameters, two GTX 580, five to six days | [Wikipedia](https://en.wikipedia.org/wiki/AlexNet) |
| `pcie` | PCIe x16 each way: 4.0 31.5 GB/s, 5.0 (2019) about 63 GB/s | [Wikipedia](https://en.wikipedia.org/wiki/PCIe) |
| `ddr5` | July 2020: up to 8 bank groups of 4 banks, burst of 16, two 32-bit subchannels, 1.1 V, refresh within 32 ms up to 85 °C, 16 ms above, 32.0 to 70.4 GB/s | [Wikipedia](https://en.wikipedia.org/wiki/DDR5) |
| `row` | Row buffer about 8 KB a bank; row open about 20 ns, closed 40, another one open 60 | [University of Utah](https://my.eng.utah.edu/~cs6810/pres/12-6810-15.pdf) |
| `hbm` | 1,024 wires; HBM1 2013 128 GB/s, HBM3 2022 819 GB/s, HBM4 2025 2,048 wires and up to 2 TB/s; 4 to 16 layers, TSVs, interposer | [Wikipedia](https://en.wikipedia.org/wiki/HBM3) |
| `nand` | Pages of 4 to 16 KiB, erased only as blocks; SLC 50,000 to 100,000 erasures, 3D TLC 1,500 to 5,000, 3D QLC 100 to 1,500; Masuoka at Toshiba from 1980, sold from 1987; 24 layers 2013, 232 in 2023 | [Wikipedia](https://en.wikipedia.org/wiki/VNAND) |
| `nandtime` | 3D TLC: page 16 KiB, over 2,000 pages a block, read 40 µs, program 400 µs, erase 3.5 ms, about 5,000 cycles | [AERO, 2024](https://arxiv.org/html/2404.10355v1) |
| `top500` | November 2026: LineShine (Shenzhen) first, 2.198 EF/s, 13,789,440 cores, 42.2 MW, processors of 304 cores; El Capitan 1.809 EF/s, 11,340,000 cores, 29.7 MW | [TOP500](https://top500.org/lists/top500/2026/11/highs/) |
| `4004add` | Intel 4004: two numbers of eight digits in 850 µs; clock at most 740 kHz | [Data sheet](https://ieeemilestones.ethw.org/w/images/2/2d/Ref2-Intel_MCS-4_DataSheet.pdf), [Wikipedia](https://en.wikipedia.org/wiki/Intel_4004) |
| `m1mem` | M1: 3.2 GHz, 68.3 GB/s; four vector units in a large core | [Wikipedia](https://en.wikipedia.org/wiki/M1_chip), [Dougall Johnson](https://dougallj.github.io/applecpu/firestorm.html) |
| `keyboard` | From key to USB: 15 to 60 ms, 30 ms in the middle | [Dan Luu](https://danluu.com/keyboard-latency/) |
| `keylag` | Key to screen: Apple IIe 30 ms, PC of 2014 80 ms at 60 Hz, 60 at 120 Hz, 50 at 165 Hz; MacBook Pro 2014 100 | [Dan Luu](https://danluu.com/input-lag/) |
| `boot` | UEFI phases SEC, PEI (cache as stack, sets up the main memory), DXE (drivers), BDS (chooses the boot device), TSL, RT | [EDK2](https://github.com/lersek/edk2/wiki/PI-Boot-Flow) |
| `epyc9965` | AMD EPYC 9965, October 2024: 192 cores, 384 threads, 384 MB L3, 500 W, 12 channels, 614 GB/s | [AMD](https://www.amd.com/en/products/processors/server/epyc/9005-series/amd-epyc-9965.html) |
| `a19` | Apple A19: 2 large and 4 small cores, 5 GPU cores, 16-core Neural Engine over 35 trillion a second, 8 GB, 68.3 GB/s | [Low End Mac](https://lowendmac.com/2025/apple-a19-specs/) |
| `watch` | Apple Watch S9 and S10: 2 cores | [Low End Mac](https://lowendmac.com/2026/s-series-apple-soc-tech-specs/) |
| `watch10` | Apple Watch Series 10: 64 GB of storage, up to 18 h; 2 GB of memory, 327 mAh (about 1.27 Wh). Series 11 also 2 GB, Series 12 (2026) 4 GB | [Apple](https://support.apple.com/121202), [EveryMac](https://everymac.com/systems/apple/apple-watch/specs/apple-watch-series-10-gps-cellular-46mm.html), [MacRumors](https://macrumors.com/2026/09/10/apple-watch-series-12-ultra-4-increased-ram) |
| `iphone17` | iPhone 17: 3,692 mAh (about 14.3 Wh), up to 30 h of video, so about 0.5 W | [BGR](https://bgr.com/2007883/how-does-iphone-17-battery-compare-other-major-phones) |
| `mbp14` | MacBook Pro 14 with M5: 72.4 Wh, up to 24 h of video, 10 CPU cores, up to 32 GB, 153 GB/s, screen up to 120 Hz | [Apple](https://support.apple.com/125405) |
| `r7725` | A server with two EPYC 9005 and 24 modules of 64 GB: 1,536 GB | [Phoronix](https://www.phoronix.com/review/dell-epyc-9005-memory-scaling) |
| `lineshine` | LineShine: two processors of 304 cores a node, each with 32 GB HBM at up to 4 TB/s and up to 256 GB DDR5; cooled with water | [ServeTheHome](https://www.servethehome.com/?p=101404), [Tom's Hardware](https://www.tomshardware.com/tech-industry/supercomputers/china-tops-the-top500-with-a-cpu-only-supercomputer-ending-el-capitans-reign) |
| `h264` | A circuit for packing H.264 films needs about 500 times less energy than a chip with four processors | [Hameed and others, ISCA 2010](https://mast.stanford.edu/pubs/understanding_sources_of_inefficiency_in_general_purpose_chips) |
| `boottime` | Dell Latitude 7420 with Fedora 43: firmware 6.898 s, loader 6.791, kernel 1.012, initrd 2.708, userspace 8.208 | [Fedora discussion](https://discussion.fedoraproject.org/t/whats-your-systemd-analyze-boot-time/178779) |
| `agc` | Apollo Guidance Computer: 2,048 words of 16 bits that could be written, 4 KB | [Wikipedia](https://en.wikipedia.org/wiki/Apollo_Guidance_Computer) |

**Chapter 17, how a chip is made**

| Key | Fact | Source |
|---|---|---|
| `fin` | DELTA, Hitachi, 1989; FinFET, Berkeley, 1998 to 1999. Intel 22 nm Tri-Gate: announced 2011, sold 2012, over 50% less power at the same speed (Intel's claim) | [Wikipedia](https://en.wikipedia.org/wiki/FinFET), [Intel](https://www.intel.com/content/dam/www/public/us/en/documents/presentation/revolutionary-22nm-transistor-technology-presentation.pdf) |
| `gaa` | Gate all around: the gate on all sides, width and number of the sheets can be chosen | [Wikipedia](https://en.wikipedia.org/wiki/GAAFET) |
| `steps` | Deposition, resist, lithography, etch, ion implantation, packaging; 300 mm wafers; up to 100 layers, up to four months | [ASML, six steps](https://www.asml.com/en/news/stories/2021/semiconductor-manufacturing-process-steps), [ASML](https://www.asml.com/en/technology/all-about-microchips/how-microchips-are-made) |
| `euv` | 13.5 nm; tin drops of about 25 µm at 70 m/s, 50,000 a second, hit twice; deep ultraviolet has 248 and 193 nm | [ASML](https://www.asml.com/en/technology/lithography-principles/light-and-lasers) |
| `mirrors` | All matter absorbs EUV: vacuum and mirrors, each gives back 70 to 75% at most; field 26 × 33 mm at an opening of 0.33 | [Wikipedia](https://en.wikipedia.org/wiki/EUVL) |
| `pure` | Silicon of 9N to 11N | [SemiconductorX](https://semiconductorx.com/semiconductor-wafer-production.html) |
| `yield` | Poisson and Murphy; faults come in clusters | [University of Rochester](https://fog.misty.com/perry/cod/references/yield_models.pdf) |
| `epyc17` | First EPYC, 2017: one die would have been 777 mm², four have 852 mm² together; 41% lower cost (AMD's claim) | [Tom's Hardware](https://www.tomshardware.com/news/amd-threadripper-epyc-mcm-cost,35306.html) |
| `vcache` | 3D V-Cache: 64 MB, 36 mm²; contacts of a package about 100 per mm², copper on copper estimated above 6,000 | [WikiChip Fuse](https://fuse.wikichip.org/?p=5531) |

The transistor lab is a **model**: natural length √(ε(Si)/(n·ε(ox))·t(Si)·t(ox)), swing 60/(1 − 2e^(−L/2λ)) mV, gate 350 mV below the opening point. It shows how
the shapes compare, not the numbers of one product; the lab says so.

**Claims to be careful with**

- "First computer" depends on the definition. Say what was first at what: programmable (Z3), electronic and general (ENIAC), running a program from its own memory (Baby).
- The stored program is not von Neumann's alone: the report of 1945 carries his name and describes the work of the ENIAC group.
- "2 nm" is the name of a process, not a length on the chip.
- The Baby's counter moves on before the fetch, so a jump names the line before the one it wants.
- A GPU "core" of a maker's data sheet is a lane, not a core in the sense of a CPU.
- NVIDIA coined "GPU" for the consumer market in 1999; graphics processors existed before.

### Kinds of parallel (14-07) and memory that fails (16-04)

- Flynn's classes: 1966, extended 1972. MISD is rare; the usual example is the flight computers of the Space Shuttle, which vote. [Wikipedia](https://en.wikipedia.org/wiki/Flynn%27s_taxonomy)
- Harvard: the Mark I read 24-bit instructions from punched tape and kept data in counters. The name “Harvard architecture” came decades later, with microcontrollers. AVR and PIC are Harvard, most large CPUs only in their split caches. [Wikipedia](https://en.wikipedia.org/wiki/Harvard_architecture)
- Near and far memory, two sockets of Intel Cascade Lake: 80 ns and 138 ns. AMD EPYC Rome: about 110 ns near, 203 to 218 ns far. [Memory performance of Rome and Cascade Lake, 2022](https://arxiv.org/abs/2204.03290). The lab uses 80 and 140 and lets a memory hand out one piece after the other: a model.
- Memory errors: more than 8% of modules had errors in a year, mostly from damaged parts, not from particles; 2.5 years of Google's servers. [DRAM Errors in the Wild, 2009](https://research.google/pubs/dram-errors-in-the-wild-a-large-scale-field-study/)
- Drives: 341,263 hard drives, 1.24% fail in a year (first quarter of 2026), 1.39% over their whole life. [Backblaze, by Help Net Security](https://www.helpnetsecurity.com/2026/07/17/hard-drive-reliability-2026-4tb-20tb/)
- RAID: Patterson, Gibson and Katz, 1988, levels 1 to 5; RAID 0 and 6 were named later. Hamming's code: 1950.

## The look: real things

The owner (2026-12-28): "I want everything to look as real as possible", "it should not look cartoonish". So hardware is never drawn as boxes. It is modelled and
rendered with real light, and the reader works on the picture.

- **Models:** `scripts/coa/parts/`, run with Blender as a Python package (`pip install bpy pillow scipy`). `models_laptop.py`, `models_board.py`, `models_package.py`,
  `models_silicon.py` are the plates of the zoom, `models_old.py` the old machines, `models_gpu.py` and `models_mem.py` the
  graphics card, its chip, a memory bank, stacked memory and flash, `plates.py` the shared shapes, materials and light, `faces.py` the pattern of the chips.
- **Pictures:** `public/coa/` `zoom/`, `old/`, `gpu/` and `mem/`, `fab/` and `today/`. After a change of a model, delete its pictures and run
  `node --experimental-strip-types scripts/coa/stops.mjs /tmp/coa-stops.json`, then `python scripts/coa/parts/zoom.py public/coa/zoom rest`
  (only missing pictures are made; the zoom itself is drawn live, see docs/ui/live-3d.md) or `python scripts/coa/parts/models_old.py public/coa/old relay`
  (`models_gpu.py` and `models_mem.py` the same way, with `STOPS=/tmp/coa-stops.json` in front; `models_fab.py public/coa/fab` for chapter 17, `models_safe.py public/coa/safe` for 14-07 and 16-04, and `models_machines.py public/coa/today` for chapter 18 without it).
- **On top of a picture:** `beyond/kit/OnChip.tsx` puts names, lights and moving tokens on the chip or on one core. It is live 3D (`live/chip/`, `docs/ui/live-3d.md`); the picture, taken by the same camera, stands in until the model has come.
  `beyond/kit/` also has the clock (`useSteps`) and the buttons (`Controls`) of every lab here. `live/Thing.tsx` shows a real thing in live 3D that can be turned, pulled apart and watched at work (`docs/ui/live-3d.md`); `beyond/photo/` is the picture with points that stands in without 3D.
- The laptop of 18-03 and 18-04 is live (`live/works/Notebook.ts`, docs/ui/live-3d.md). Without 3D `beyond/today/Laptop.tsx` stands in, the rendered laptop with a live page on its screen and keys that can be pressed; `today/laptopGlass.ts` works out where they lie in the picture.
- Graphs, tables and time lines are not hardware. They stay in the look of the course.

## The labs

| Lab | Lesson | Code in `client/src/motion/computer/beyond/` |
|---|---|---|
| `relay-parts`, `carry-wheels` | 13-01 | `photo/`, `wheels/`, live 3D in `live/works/` |
| `first-program` | 13-02 | `baby/` |
| `three-switches` | 13-03 | `photo/` |
| `core-plane` | 13-04 | `cores/`, live 3D in `live/works/` |
| `core-wide`, `core-window` | 14-01, 14-02 | `cpu/CoreAtWork.tsx` |
| `beat-the-predictor` | 14-03 | `cpu/BeatPredictor.tsx` |
| `photo-lanes` | 14-04 | `cpu/PhotoLanes.tsx` |
| `shared-line` | 14-05 | `cpu/SharedLine.tsx` |
| `who-works` | 14-06 | `cpu/WhoWorks.tsx` |
| `whose-memory` | 14-07 | `cpu/WhoseMemory.tsx` |
| `one-triangle`, `cup-stages` | 15-01 | `gpu/OneTriangle.tsx`, `gpu/CupLab.tsx` (WebGL, live) |
| `gpu-pool`, `card-parts` | 15-02 | `gpu/PoolLab.tsx`, `photo/` |
| `warp-turns`, `lanes-if` | 15-03, 15-04 | `gpu/WarpLab.tsx`, `gpu/IfLab.tsx` |
| `shape-grid`, `who-computes` | 15-05, 15-06 | `gpu/ShapeLab.tsx`, `gpu/ChooseLab.tsx` |
| `open-rows`, `tower-parts` | 16-01 | `mem/RowsLab.tsx`, `photo/` |
| `one-read`, `line-walk` | 16-02 | `mem/OneReadLab.tsx`, `mem/WalkLab.tsx` |
| `nand-parts`, `wear-out` | 16-03 | `photo/`, `mem/WearLab.tsx` |
| `module-parts`, `pull-a-drive` | 16-04 | `photo/`, `safe/DrivesLab.tsx` |
| `gate-shapes` | 17-01 | `fab/GateLab.tsx` (live: `live/works/Gate.ts`) |
| `sand-parts`, `print-layers`, `euv-parts` | 17-02 | `fab/` |
| `wafer-yield`, `chiplet-parts` | 17-03 | `fab/` |
| `inside-the-computer` | 18-01 | `../live/` (docs/ui/live-3d.md) |
| `app-blocks` | 18-02 | `today/BlocksLab.tsx` |
| `power-on` | 18-03 | `today/PowerLab.tsx` |
| `key-way` | 18-04 | `today/KeyLab.tsx` |
| `machine-parts`, `machine-race` | 18-05 | `today/MachineParts.tsx`, `today/MachinesLab.tsx` |
| `whole-story` | 18-06 | `story/StoryFilm.tsx`, its acts in `rules/story.ts` |

Look at one with `npm run client:dev`, then `/viz-lab?lab=<id>`.

## The zoom (18-01), built

- Nine stops: laptop, board, package, chip, core, adder, one bit, gate, transistor. Each stop has a door with the shape of the next plate, so the way in has no jump.
  The reader opens the laptop, turns the first four stops, taps parts, travels in and out. It plays by itself on screen, until touched.
- It is a film of pictures made beforehand (`film.ts`): the way between two stops, the laptop as it opens, each stop from fifteen sides, and the light of each wire alone,
  added on top when it carries a 1. `camera.ts` is shared with the renderer, so names, outlines and taps fit the pictures.
- The last four stops run the reader's own addition: 25 + 17 in the adder, its bits in nine NAND gates, one of those in four switches, one of
  those closing. Flipping an input anywhere keeps the numbers true.
- Sizes from the adder down are worked out from the average density of the M1 (16 billion transistors on 120 mm²). The size of a core and the
  places of the blocks are a drawing, not a map of Apple's chip: the lesson says so.

## Order of work

1. The rules, with tests (done).
2. Chapter 13, lesson 18-01 and chapter 14 (done, 2026-12-28).
3. Chapters 15 and 16 (done, 2026-12-28).
4. Chapter 17 (done, 2026-12-28), and the rest of 18.
