#!/usr/bin/env python3
"""N16, the course's machine, written apart from the site's engine.

The engine is client/src/motion/computer/rules/n16.ts; tests/computer-n16.test.js
gives both the same random programs and compares every step. Lessons import this
file to check their programs:

    from _n16 import assemble, run
    steps = run(assemble('LI R1, 3\\nOUT R1\\nHALT'))

As a program it reads a JSON list of sources and prints a JSON list of traces.
"""
import json
import re
import sys

OPS = ['HALT', 'ADD', 'SUB', 'AND', 'OR', 'SLT', 'ADDI', 'LI', 'LOAD', 'STORE', 'BEQ', 'BNE', 'JUMP', 'CALL', 'JR', 'OUT']
MASK = 0xFFFF


def sign(v, bits=16):
    v &= (1 << bits) - 1
    return v - (1 << bits) if v >> (bits - 1) else v


def assemble(src):
    """The words of a program, from address 0."""
    labels, items = {}, []
    for line in src.splitlines():
        line = re.sub(r'[;#].*', '', line).strip()
        while m := re.match(r'([A-Za-z_]\w*)\s*:\s*', line):
            labels[m[1]] = len(items)
            line = line[m.end():]
        if line:
            items.append(line)

    def num(a):
        return int(a) if re.fullmatch(r'[+-]?\d+', a) else labels[a]

    def reg(a):
        return int(re.fullmatch(r'[Rr]([0-7])', a)[1])

    words = []
    for here, item in enumerate(items):
        if re.fullmatch(r'-?\d+', item):
            words.append(int(item) & MASK)
            continue
        op, _, rest = item.partition(' ')
        code = OPS.index(op.upper()) << 12
        a = [x.strip() for x in rest.split(',')] if rest.strip() else []
        match op.upper():
            case 'HALT':
                pass
            case 'ADD' | 'SUB' | 'AND' | 'OR' | 'SLT':
                code |= reg(a[0]) << 9 | reg(a[1]) << 6 | reg(a[2]) << 3
            case 'ADDI':
                code |= reg(a[0]) << 9 | reg(a[1]) << 6 | num(a[2]) & 63
            case 'LOAD' | 'STORE':
                m = re.fullmatch(r'(.*?)\s*\(\s*(\w+)\s*\)', a[1])
                base, off = (reg(m[2]), num(m[1]) if m[1] else 0) if m else (0, num(a[1]))
                code |= reg(a[0]) << 9 | base << 6 | off & 63
            case 'BEQ' | 'BNE':
                far = int(a[2]) if re.fullmatch(r'[+-]?\d+', a[2]) else labels[a[2]] - here - 1
                code |= reg(a[0]) << 9 | reg(a[1]) << 6 | far & 63
            case 'LI' | 'CALL':
                code |= reg(a[0]) << 9 | num(a[1]) & 511
            case 'JUMP':
                code |= num(a[0]) & 4095
            case 'JR' | 'OUT':
                code |= reg(a[0]) << 6
        words.append(code)
    return words


def run(words, most=500):
    """One dict per executed instruction: where it stood, and the machine after it."""
    mem = dict(enumerate(words))
    r = [0] * 8
    pc, out, trace = 0, [], []
    while len(trace) < most:
        at, w = pc, mem.get(pc, 0)
        op, x, y, z = OPS[w >> 12], w >> 9 & 7, w >> 6 & 7, w >> 3 & 7
        pc = pc + 1 & MASK
        near, new, trips = sign(w, 6), None, 1
        if op == 'ADD':
            new = r[y] + r[z]
        elif op == 'SUB':
            new = r[y] - r[z]
        elif op == 'AND':
            new = r[y] & r[z]
        elif op == 'OR':
            new = r[y] | r[z]
        elif op == 'SLT':
            new = int(sign(r[y]) < sign(r[z]))
        elif op == 'ADDI':
            new = r[y] + near
        elif op == 'LI':
            new = sign(w, 9)
        elif op == 'LOAD':
            new, trips = mem.get(r[y] + near & MASK, 0), 2
        elif op == 'STORE':
            mem[r[y] + near & MASK], trips = r[x], 2
        elif op == 'BEQ' and r[x] == r[y] or op == 'BNE' and r[x] != r[y]:
            pc = pc + near & MASK
        elif op == 'JUMP':
            pc = w & 4095
        elif op == 'CALL':
            new, pc = pc, w & 511
        elif op == 'JR':
            pc = r[y]
        elif op == 'OUT':
            out.append(r[y])
        if new is not None and x:
            r[x] = new & MASK
        trace.append({'at': at, 'op': op, 'pc': pc, 'regs': r[:], 'out': out[:], 'trips': trips, 'mem': dict(mem)})
        if op == 'HALT':
            break
    return trace


if __name__ == '__main__':
    print(json.dumps([[{**s, 'mem': {k: v for k, v in s['mem'].items() if v}} for s in run(assemble(src), 60)] for src in json.load(sys.stdin)]))
