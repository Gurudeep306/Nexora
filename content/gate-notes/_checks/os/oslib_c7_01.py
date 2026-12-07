"""Reference library for OS Chapter 7, Lesson 1 (the file-system interface and
directories).

Every number, table and trace the lesson shows is computed here, and the check
content/gate-notes/_checks/os/ch7_l01_file-system-interface.py re-derives them
(plus the PYQ keys and the practice answers) from this file.

    python3 content/gate-notes/_checks/os/oslib_c7_01.py        # self-test
"""
import json
import pathlib
import sys
import sys as _sys, pathlib as _pl
_sys.path.insert(0, str(_pl.Path(__file__).resolve().parent.parent))
from _tidy import tidy  # noqa: E402  (float noise out of figure JSON)

ROOT = pathlib.Path(__file__).resolve().parents[4]
VIZ = ROOT / "content" / "gate-notes" / "os" / "viz"


def save_viz(name, spec):
    """Write a generated scene. Without --write, only check that the file on
    disk is current."""
    path = VIZ / f"{name}.json"
    text = tidy(json.dumps(spec, indent=1, ensure_ascii=False)) + "\n"
    if path.exists() and path.read_text() == text:
        return path
    assert "--write" in sys.argv, f"{path.name} is stale or missing: re-run this generator with --write"
    VIZ.mkdir(parents=True, exist_ok=True)
    path.write_text(text)
    return path


def fmt(x):
    """Format a number the way the lesson prints it."""
    f = float(x)
    if f == int(f):
        return str(int(f))
    return f"{f:.4g}"


# ── File attributes ──────────────────────────────────────────────────────────
# (attribute, what it records) — Silberschatz 10e §13.1.2 / Tanenbaum 4e §4.1.2.
FILE_ATTRS = [
    ("name", "the human-readable name, unique inside its directory"),
    ("identifier", "a number that uniquely identifies the file inside the file system (the inode number)"),
    ("type", "regular file, directory, device, pipe, … — used by programs that care"),
    ("location", "a pointer to the file's blocks on the disk"),
    ("size", "current size in bytes (and often the maximum allowed size)"),
    ("protection", "who may read, write or execute the file"),
    ("timestamps", "creation time, last-modified time, last-access time"),
    ("owner", "the user who owns the file (and can change its protection)"),
]

# The attributes the FCB keeps in memory (the on-disk copy is the inode).
FCB_FIELDS = [
    ("file permissions", "read/write/execute bits for owner, group and others"),
    ("file dates", "creation, last access, last write"),
    ("owner, group, ACL", "who owns it and the access-control list"),
    ("size", "number of bytes in the file"),
    ("blocks / pointers", "the disk blocks of the file (or the index block)"),
]


# ── Protection bits ──────────────────────────────────────────────────────────
def perm_octal(owner, group, other):
    """owner/group/other are 'rwx'-style strings; returns e.g. '644'."""
    out = []
    for who in (owner, group, other):
        v = 0
        if "r" in who:
            v += 4
        if "w" in who:
            v += 2
        if "x" in who:
            v += 1
        out.append(v)
    return "".join(map(str, out))


def check_access(fcb_perms, user_class, op):
    """fcb_perms like '644', user_class in {'owner','group','other'}, op in
    {'r','w','x'}. Returns True when the class's bits allow op."""
    idx = {"owner": 0, "group": 1, "other": 2}[user_class]
    need = {"r": 4, "w": 2, "x": 1}[op]
    return (int(fcb_perms[idx]) & need) != 0


# ── Open-file tables ─────────────────────────────────────────────────────────
class OpenFileEntry:
    """One row of the system-wide open-file table."""

    def __init__(self, ino, flags):
        self.ino = ino          # pointer to the in-memory FCB (inode)
        self.offset = 0         # current file position (shared by all fds to this entry)
        self.flags = flags      # read/write/append status flags
        self.count = 0          # how many per-process fds point here


class VFS:
    """A tiny in-memory file system: FCB table + open-file table + per-process
    fd tables, enough to model open/close/fork sharing exactly."""

    def __init__(self):
        self.fcbs = {}            # ino -> dict(size, link_count, ...)
        self.open_table = []      # system-wide open-file table
        self.procs = {}           # pid -> {fd: index into open_table}
        self.next_ino = 1
        self.next_pid = 1

    def create(self, size=0):
        ino = self.next_ino
        self.next_ino += 1
        self.fcbs[ino] = {"size": size, "link_count": 1, "blocks": []}
        return ino

    def new_proc(self):
        pid = self.next_pid
        self.next_pid += 1
        self.procs[pid] = {}
        return pid

    def open(self, pid, ino, flags="r"):
        """open() (POSIX): every call creates a NEW open-file description with
        its own offset, appended to the system-wide table; the fd points to
        it. Sharing of an offset happens only through fork()/dup()."""
        e = OpenFileEntry(ino, flags)
        e.count = 1
        self.open_table.append(e)
        fd = max(self.procs[pid]) + 1 if self.procs[pid] else 0
        self.procs[pid][fd] = len(self.open_table) - 1
        return fd

    def read(self, pid, fd, n):
        """read(n) advances the SHARED offset of the open-file entry."""
        e = self.open_table[self.procs[pid][fd]]
        got = min(n, self.fcbs[e.ino]["size"] - e.offset)
        e.offset += got
        return got

    def seek(self, pid, fd, pos):
        e = self.open_table[self.procs[pid][fd]]
        e.offset = pos

    def close(self, pid, fd):
        i = self.procs[pid].pop(fd)
        self.open_table[i].count -= 1
        if self.open_table[i].count == 0:
            del self.open_table[i]
            # fix up indexes
            for p in self.procs.values():
                for k in p:
                    if p[k] > i:
                        p[k] -= 1

    def fork(self, pid):
        """fork(): the child SHARES the parent's fd table entries (same open
        file descriptions, hence the same offsets)."""
        child = self.new_proc()
        self.procs[child] = dict(self.procs[pid])
        for i in self.procs[child].values():
            self.open_table[i].count += 1
        return child


# ── Access methods ───────────────────────────────────────────────────────────
def sequential_read(records, n):
    """Sequential access: records are read in order, one after another.
    Returns the list of records read (the head moves one record per read)."""
    return records[:n]


def direct_block(record_no, rec_size, block_size):
    """Direct access: record i lives in block floor(i * rec_size / block_size),
    at byte (i * rec_size) mod block_size inside it. Returns (block, offset)."""
    byte = record_no * rec_size
    return byte // block_size, byte % block_size


def indexed_lookup(index, key):
    """Indexed access: the index maps a key to a block; one index probe + one
    block read. Returns the block or None."""
    return index.get(key)


# ── Directories ──────────────────────────────────────────────────────────────
def resolve_path(tree, path):
    """Resolve '/a/b/c' in a nested-dict tree {'name': subtree-or-None}.
    Returns (node, steps): the node found and how many components were
    examined. Raises KeyError when a component is missing."""
    parts = [p for p in path.split("/") if p]
    node = tree
    steps = 0
    for p in parts:
        steps += 1
        if p not in node:
            raise KeyError(p)
        node = node[p]
    return node, steps


def linear_scan_length(op, names, target=None):
    """How far a linear-list directory must be scanned for op.
    create/rename must check the WHOLE list (a duplicate could be anywhere) —
    that is a full scan by necessity. delete/open stop at the target's node,
    so they need only position(target)+1 entries, not necessarily all."""
    if op in ("create", "rename"):
        return len(names)
    assert target in names
    return names.index(target) + 1


def ops_needing_full_scan():
    """GATE 2021: in a linear-list directory, which operations NECESSARILY
    require a full scan? Creation (duplicate check) and renaming (the new name
    must not exist anywhere) do; deletion and opening stop when the entry is
    found."""
    return ["create", "rename"]


# ── Links ────────────────────────────────────────────────────────────────────
class LinkFS:
    """Directory entries -> inode numbers, with hard and symbolic links.

    A hard link adds a directory entry that points to the SAME inode (the
    link count rises). A symbolic link is a small file of type 'symlink' whose
    content is a path; resolving a name follows symlink entries (bounded).
    """

    def __init__(self):
        self.inodes = {}       # ino -> {'type': 'file'|'symlink'|'dir', 'data'/'target', 'links': n}
        self.dir = {}          # name -> ino
        self.next_ino = 1

    def mkfile(self, name, data=""):
        ino = self.next_ino
        self.next_ino += 1
        self.inodes[ino] = {"type": "file", "data": data, "links": 1}
        self.dir[name] = ino
        return ino

    def hard_link(self, old, new):
        """ln old new: a second name for the same inode."""
        ino = self.dir[old]
        self.inodes[ino]["links"] += 1
        self.dir[new] = ino
        return ino

    def symlink(self, target, new, overwrite=True):
        """ln -s target new. The exam's model (GATE IT-2005): the command
        creates the name `new`, replacing any existing entry. On current GNU
        coreutils a plain `ln -s` refuses to overwrite without -f; the exam
        model is the overwrite one — recorded in _errata/os.md."""
        if new in self.dir and not overwrite:
            raise FileExistsError(new)
        if new in self.dir:
            old_ino = self.dir.pop(new)
            self.inodes[old_ino]["links"] -= 1
            if self.inodes[old_ino]["links"] == 0:
                del self.inodes[old_ino]
        ino = self.next_ino
        self.next_ino += 1
        self.inodes[ino] = {"type": "symlink", "target": target, "links": 1}
        self.dir[new] = ino
        return ino

    def unlink(self, name):
        """rm name: remove the directory entry; the inode survives while its
        link count is positive."""
        ino = self.dir.pop(name)
        self.inodes[ino]["links"] -= 1
        alive = self.inodes[ino]["links"] > 0
        if not alive:
            del self.inodes[ino]
        return alive

    def resolve(self, name, max_hops=40):
        """Follow symlinks from `name`. Returns (ino, hops, final_name)."""
        hops = 0
        cur = name
        while self.inodes[self.dir[cur]]["type"] == "symlink":
            hops += 1
            assert hops <= max_hops, "symlink loop"
            cur = self.inodes[self.dir[cur]]["target"]
        return self.dir[cur], hops, cur

    def read(self, name):
        ino, _, final = self.resolve(name)
        return self.inodes[ino]["data"], final


# ── Mounting ─────────────────────────────────────────────────────────────────
class MountTable:
    """mount(file_system, mount_point): paths under mount_point are resolved
    in the mounted file system instead of the root one."""

    def __init__(self):
        self.mounts = {}       # mount_point -> file system name

    def mount(self, mp, fs):
        self.mounts[mp] = fs

    def umount(self, mp):
        del self.mounts[mp]

    def fs_for(self, path):
        """The file system that owns `path`: the longest matching mount point."""
        best = "/"
        for mp in self.mounts:
            if path == mp or path.startswith(mp.rstrip("/") + "/"):
                if len(mp) > len(best):
                    best = mp
        return self.mounts.get(best, "root"), best


# ── PYQ 1996 helpers ─────────────────────────────────────────────────────────
def pyq1996_max_files(block_bytes=4096, entry_bytes=4):
    """One-level directory in a single block: entries per block."""
    return block_bytes // entry_bytes


def pyq1996_max_file_blocks(entry_bits=8):
    """FAT chain length: an entry of k bits names at most 2^k data blocks
    (the exam's convention counts all 2^k values as usable chain links)."""
    return 2 ** entry_bits


# ── GATE radar data for this lesson ──────────────────────────────────────────
PYQ_IDS = [
    "cse-1993-ii-a-7-8",   # root directory placement (MSQ)
    "cse-1996-b-71",       # one-level directory + FAT: max files, max file size
    "cse-1997-a-22",       # I/O redirection (MCQ)
    "it-2005-cs-17",       # ln -s chain (MCQ, needsReview)
    "it-2008-it-14",       # hard link + rm + append (MCQ)
    "cse-2021-1-cs-15",    # linear-list directory scans (MSQ)
]


if __name__ == "__main__":
    # Self-test on hand-checked cases.
    assert perm_octal("rwx", "r-x", "r--") == "754"
    assert check_access("644", "owner", "w") and not check_access("644", "other", "w")
    assert check_access("755", "other", "x")

    v = VFS()
    ino = v.create(size=100)
    p1 = v.new_proc()
    fd = v.open(p1, ino)
    assert v.read(p1, fd, 30) == 30
    p2 = v.fork(p1)                       # child shares the entry and offset
    assert v.read(p2, fd, 10) == 10       # same offset continues: 40 used
    assert v.open_table[0].offset == 40 and v.open_table[0].count == 2
    fd2 = v.open(p1, ino)                 # second open in same process: NEW entry
    assert v.open_table[fd2 if fd2 < len(v.open_table) else 0].offset == 0
    assert len(v.open_table) == 2

    assert sequential_read(["a", "b", "c", "d"], 3) == ["a", "b", "c"]
    assert direct_block(7, 100, 512) == (1, 188)   # byte 700 -> block 1, off 188
    assert direct_block(0, 100, 512) == (0, 0)
    assert indexed_lookup({"a": 3, "b": 9}, "b") == 9

    tree = {"home": {"user": {"notes.txt": None}}, "etc": {"passwd": None}}
    node, steps = resolve_path(tree, "/home/user/notes.txt")
    assert steps == 3 and node is None
    try:
        resolve_path(tree, "/home/x")
        assert False
    except KeyError:
        pass
    names = ["a", "b", "foo", "c"]
    assert linear_scan_length("create", names) == 4
    assert linear_scan_length("open", names, "foo") == 3
    assert ops_needing_full_scan() == ["create", "rename"]

    fs = LinkFS()
    fs.mkfile("file1", "hobbies")
    fs.mkfile("file2", "friends")
    fs.mkfile("file3", "courses")
    fs.symlink("file1", "file2")          # exam model: replaces file2's entry
    fs.symlink("file2", "file3")
    assert fs.read("file3") == ("hobbies", "file1")     # file3 -> file2 -> file1
    assert "file2" not in fs.inodes or fs.inodes[fs.dir["file2"]]["type"] == "symlink"
    lost = [n for n in ("file2", "file3") if fs.inodes[fs.dir[n]]["type"] == "symlink"]
    assert lost == ["file2", "file3"]                    # friends and courses gone

    fs2 = LinkFS()
    fs2.mkfile("alpha", "Mathematics\n")
    fs2.hard_link("alpha", "beta")
    assert fs2.inodes[fs2.dir["beta"]]["links"] == 2
    assert fs2.unlink("alpha") is True                   # beta still alive
    assert fs2.read("beta")[0] == "Mathematics\n"
    fs2.inodes[fs2.dir["beta"]]["data"] += "Information Technology\n"
    assert fs2.read("beta")[0] == "Mathematics\nInformation Technology\n"

    m = MountTable()
    m.mount("/mnt/usb", "usb")
    assert m.fs_for("/mnt/usb/DCIM/a.jpg") == ("usb", "/mnt/usb")
    assert m.fs_for("/home/u/x") == ("root", "/")

    assert pyq1996_max_files() == 1024
    assert pyq1996_max_file_blocks(8) == 256
    print("oslib_c7_01: ok")
