"""Reference data and computations for OS Chapter 7, Lesson 06.

The lesson, scenes, practice answers and checker all use this one model.  The
matrices are deliberately small teaching models, not descriptions of one
particular kernel's ACL selection algorithm.
"""

from __future__ import annotations

from copy import deepcopy
from hashlib import pbkdf2_hmac
from math import log2
from pathlib import Path
import json
import sys as _sys, pathlib as _pl
_sys.path.insert(0, str(_pl.Path(__file__).resolve().parent.parent))
from _tidy import tidy  # noqa: E402  (float noise out of figure JSON)

PREFIX = "os-protection-and-security-"
SCENE_NAMES = [
    PREFIX + suffix
    for suffix in (
        "domains",
        "matrix",
        "rights",
        "acl",
        "caps",
        "lock-key",
        "storage",
        "revocation",
        "deputy",
        "least",
        "unix-ids",
        "auth",
        "passwords",
        "buffer",
        "malware",
        "defense",
    )
]
PYQ_IDS: list[str] = []

DOMAINS = ["D1", "D2", "D3"]
OBJECTS = ["report", "code", "printer", "D2"]
MATRIX = {
    "D1": {"report": "rw", "code": "rw", "printer": "", "D2": "switch"},
    "D2": {"report": "r", "code": "r", "printer": "p", "D2": ""},
    "D3": {"report": "r", "code": "", "printer": "p", "D2": ""},
}
DOMAIN_SWITCHES = {("D1", "D2"), ("D2", "D1")}
REQUESTS = [
    ("D1", "report", "w"),
    ("D3", "code", "r"),
    ("D2", "printer", "p"),
    ("D3", "report", "w"),
    ("D2", "report", "r"),
]

RIGHTS_MATRIX = {
    "admin": {"report": "rwo", "guest-domain": "control"},
    "editor": {"report": "r*w*", "guest-domain": ""},
    "guest": {"report": "r", "guest-domain": ""},
}

ACL = {
    "report": {"editor": "rw", "guest": "r", "auditor": "r"},
    "code": {"editor": "rwx", "guest": "", "auditor": "r"},
}
ACL_REQUESTS = [
    ("editor", "report", "w"),
    ("guest", "report", "w"),
    ("auditor", "report", "r"),
    ("guest", "code", "x"),
]

CAPABILITIES = {
    "D1": [
        {"id": 7, "object": "report", "rights": "rw", "delegate": True, "generation": 2},
        {"id": 9, "object": "printer", "rights": "p", "delegate": False, "generation": 1},
    ],
    "D2": [
        {"id": 8, "object": "report", "rights": "r", "delegate": False, "generation": 2},
    ],
    "D3": [],
}
CAP_REQUESTS = [
    ("D1", 7, "report", "w"),
    ("D2", 8, "report", "r"),
    ("D2", 7, "report", "w"),
    ("D3", 9, "printer", "p"),
]

LOCK_KEY_OBJECTS = {"report": 0b1011, "printer": 0b0110}
LOCK_KEY_CAPS = {
    "C1": {"domain": "D1", "object": "report", "key": 0b1011, "rights": "rw"},
    "C2": {"domain": "D2", "object": "report", "key": 0b0011, "rights": "r"},
    "C3": {"domain": "D2", "object": "printer", "key": 0b0110, "rights": "p"},
}

STORAGE_INPUT = {
    "domains": 120,
    "objects": 800,
    "nonempty": 2400,
    "cell_bytes": 2,
    "entry_bytes": 12,
    "dense_nonempty": 20000,
}

LEAST_FULL_RIGHTS = [
    "read mail",
    "write mail",
    "read contacts",
    "write contacts",
    "read files",
    "write files",
    "network send",
    "install",
    "administer",
]
LEAST_COMPONENT_RIGHTS = ["read mail", "network send"]

UNIX_ID_STATES = [
    ("start", 1000, 1000, 1000),
    ("exec setuid", 1000, 0, 0),
    ("seteuid(1000)", 1000, 1000, 0),
    ("seteuid(0)", 1000, 0, 0),
    ("setuid(1000)", 1000, 1000, 1000),
]

PASSWORD = "correct horse"
PASSWORD_SALTS = [bytes([0x0A]), bytes([0x2B])]
PASSWORD_ITERATIONS = 1000  # Deliberately tiny, deterministic teaching parameter.
PASSWORD_USERS = 100
PASSWORD_GUESSES = 1000
OTP_DIGITS = 6
OTP_ONLINE_TRIES = 5
WORD_COUNT = 4
WORD_DICTIONARY = 2048

BUFFER_CAPACITY = 8
BUFFER_INPUT = "security"
BUFFER_FILE_MODE = 0o600

MALWARE = [
    ("FreeNotes", "useful-looking add-on; no self-copy", "trojan"),
    ("DocMacro", "attaches to documents; runs with a host", "virus"),
    ("NetBot", "copies itself across vulnerable hosts", "worm"),
    ("FridayWipe", "sleeps until a date, then deletes", "logic bomb"),
    ("MaintDoor", "hidden route around normal login", "backdoor"),
    ("GhostKit", "hides processes and files from tools", "rootkit"),
]

DEFENSE_LAYERS = [
    ("source", "verify origin; refuse unexpected macros"),
    ("build", "bounds checks and memory-safe code"),
    ("run", "canaries, NX and ASLR raise attack cost"),
    ("privilege", "small UID/capability set limits damage"),
    ("observe", "logs and alerts expose unusual actions"),
    ("recover", "tested, separated backups restore data"),
]


def rights_allow(cell: str, operation: str) -> bool:
    """A starred right still contains the underlying access right."""
    return operation in cell


def matrix_allows(domain: str, obj: str, operation: str) -> bool:
    return rights_allow(MATRIX.get(domain, {}).get(obj, ""), operation)


def matrix_trace() -> list[dict[str, object]]:
    return [
        {"domain": d, "object": o, "operation": op, "allowed": matrix_allows(d, o, op)}
        for d, o, op in REQUESTS
    ]


def apply_rights_operations() -> tuple[dict[str, dict[str, str]], list[dict[str, object]]]:
    """Exercise copy, owner and control rights independently."""
    matrix = deepcopy(RIGHTS_MATRIX)
    events: list[dict[str, object]] = []

    allowed = "r*" in matrix["editor"]["report"] or "r" in matrix["editor"]["report"] and "*" in matrix["editor"]["report"]
    events.append({"op": "copy r: editor→guest", "allowed": allowed})
    if allowed:
        matrix["guest"]["report"] = "r"

    allowed = "r*" in matrix["guest"]["report"] or "r" in matrix["guest"]["report"] and "*" in matrix["guest"]["report"]
    events.append({"op": "copy r: guest→admin", "allowed": allowed})
    if allowed:
        matrix["admin"]["report"] += "r"

    allowed = "o" in matrix["admin"]["report"]
    events.append({"op": "owner grants w to guest", "allowed": allowed})
    if allowed and "w" not in matrix["guest"]["report"]:
        matrix["guest"]["report"] += "w"

    allowed = "control" in matrix["admin"]["guest-domain"]
    events.append({"op": "control deletes guest w", "allowed": allowed})
    if allowed:
        matrix["guest"]["report"] = matrix["guest"]["report"].replace("w", "")

    allowed = "o" in matrix["guest"]["report"] or "control" in matrix["guest"]["guest-domain"]
    events.append({"op": "guest grants w to editor", "allowed": allowed})
    if allowed:
        matrix["editor"]["report"] += "w"
    return matrix, events


def acl_allows(domain: str, obj: str, operation: str) -> bool:
    return rights_allow(ACL.get(obj, {}).get(domain, ""), operation)


def acl_trace() -> list[dict[str, object]]:
    return [
        {"domain": d, "object": o, "operation": op, "allowed": acl_allows(d, o, op)}
        for d, o, op in ACL_REQUESTS
    ]


def capability_allows(domain: str, cap_id: int, obj: str, operation: str) -> bool:
    for cap in CAPABILITIES.get(domain, []):
        if cap["id"] == cap_id:
            return cap["object"] == obj and rights_allow(cap["rights"], operation)
    return False


def capability_trace() -> list[dict[str, object]]:
    return [
        {"domain": d, "id": cap_id, "object": o, "operation": op,
         "allowed": capability_allows(d, cap_id, o, op)}
        for d, cap_id, o, op in CAP_REQUESTS
    ]


def delegate_capability(source: str, destination: str, cap_id: int, rights: str) -> dict[str, object]:
    """Delegate a subset only when the source ticket carries delegate permission."""
    cap = next(c for c in CAPABILITIES[source] if c["id"] == cap_id)
    subset = all(rights_allow(cap["rights"], r) for r in rights)
    allowed = bool(cap["delegate"]) and subset
    if allowed:
        CAPABILITIES[destination].append({
            "id": 10,
            "object": cap["object"],
            "rights": rights,
            "delegate": False,
            "generation": cap["generation"],
        })
    return {"allowed": allowed, "subset": subset, "new_id": 10 if allowed else None}


def lock_key_allows(cap_id: str, obj: str, operation: str, locks: dict[str, int] | None = None) -> bool:
    locks = LOCK_KEY_OBJECTS if locks is None else locks
    cap = LOCK_KEY_CAPS[cap_id]
    return cap["object"] == obj and cap["key"] == locks.get(obj) and rights_allow(cap["rights"], operation)


def lock_key_trace() -> list[dict[str, object]]:
    return [
        {"id": "C1", "object": "report", "operation": "w", "allowed": lock_key_allows("C1", "report", "w")},
        {"id": "C2", "object": "report", "operation": "r", "allowed": lock_key_allows("C2", "report", "r")},
        {"id": "C3", "object": "printer", "operation": "p", "allowed": lock_key_allows("C3", "printer", "p")},
        {"id": "C2", "object": "printer", "operation": "p", "allowed": lock_key_allows("C2", "printer", "p")},
    ]


def storage_stats(nonempty: int | None = None) -> dict[str, float | int]:
    d = STORAGE_INPUT
    n = d["nonempty"] if nonempty is None else nonempty
    dense = d["domains"] * d["objects"] * d["cell_bytes"]
    sparse = n * d["entry_bytes"]
    return {
        "cells": d["domains"] * d["objects"],
        "dense_bytes": dense,
        "dense_kib": dense / 1024,
        "nonempty": n,
        "sparse_bytes": sparse,
        "sparse_kib": sparse / 1024,
        "saving_bytes": dense - sparse,
        "density_percent": 100 * n / (d["domains"] * d["objects"]),
        "break_even_entries": dense // d["entry_bytes"],
        "sparse_over_dense_percent": 100 * sparse / dense,
    }


def least_privilege_stats() -> dict[str, float | int]:
    full = len(LEAST_FULL_RIGHTS)
    component = len(LEAST_COMPONENT_RIGHTS)
    return {
        "full": full,
        "component": component,
        "avoided": full - component,
        "reduction_percent": 100 * (full - component) / full,
    }


def password_digest(salt: bytes, password: str = PASSWORD) -> str:
    return pbkdf2_hmac("sha256", password.encode(), salt, PASSWORD_ITERATIONS, dklen=4).hex()


def password_work() -> dict[str, int]:
    return {
        "unsalted_hashes": PASSWORD_GUESSES,
        "salted_hashes": PASSWORD_USERS * PASSWORD_GUESSES,
        "extra_factor": PASSWORD_USERS,
    }


def authentication_stats() -> dict[str, float | int]:
    possibilities = 10 ** OTP_DIGITS
    return {
        "otp_possibilities": possibilities,
        "five_try_probability": OTP_ONLINE_TRIES / possibilities,
        "five_try_percent": 100 * OTP_ONLINE_TRIES / possibilities,
        "word_entropy": WORD_COUNT * log2(WORD_DICTIONARY),
    }


def buffer_stats() -> dict[str, int | str | bool]:
    # C snprintf returns the full required length, excluding the terminating NUL.
    needed = len(BUFFER_INPUT.encode())
    stored = BUFFER_INPUT[: BUFFER_CAPACITY - 1]
    return {
        "capacity": BUFFER_CAPACITY,
        "needed": needed,
        "stored": stored,
        "stored_bytes": len(stored.encode()),
        "nul_bytes": 1,
        "unsafe_bytes": needed + 1,
        "overflow_bytes": needed + 1 - BUFFER_CAPACITY,
        "truncated": needed >= BUFFER_CAPACITY,
        "mode_octal": f"{BUFFER_FILE_MODE:o}",
        "c_output": f"needed={needed} stored={stored} wrote={len(stored)} mode={BUFFER_FILE_MODE:o} truncated=yes",
    }


def revocation_trace() -> list[dict[str, object]]:
    """Compare ACL removal with generation-based invalidation of copied tickets."""
    return [
        {"event": "initial ACL guest=r; ticket generation=7", "acl_guest": True, "guest_cap": True, "generation": 7},
        {"event": "remove guest from ACL", "acl_guest": False, "guest_cap": True, "generation": 7},
        {"event": "new ACL check", "acl_guest": False, "guest_cap": True, "generation": 7},
        {"event": "independent old ticket check", "acl_guest": False, "guest_cap": True, "generation": 7},
        {"event": "object generation 7→8", "acl_guest": False, "guest_cap": False, "generation": 8},
        {"event": "reissue editor ticket at generation 8", "acl_guest": False, "guest_cap": False, "generation": 8},
        {"event": "old guest ticket rejected", "acl_guest": False, "guest_cap": False, "generation": 8},
        {"event": "new editor ticket accepted", "acl_guest": False, "guest_cap": False, "generation": 8},
    ]


def save_viz(name: str, scene: dict, root: Path | None = None) -> Path:
    if root is None:
        root = Path(__file__).resolve().parents[2] / "os" / "viz"
    root.mkdir(parents=True, exist_ok=True)
    path = root / f"{name}.json"
    path.write_text(tidy(json.dumps(scene, indent=2)) + "\n", encoding="utf-8")
    return path
