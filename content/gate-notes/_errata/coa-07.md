# Computer Organisation, chapter 7: errata (internal)

Past questions whose printed text or key has a flaw. Every other key of the chapter is derived again in
`_checks/coa/_pipelining_*.py` and agrees with the bank.

| Question | What is wrong | What the lesson does |
|---|---|---|
| `it-2004-it-46` | Option D prints “R1 → R3; R1 → R3; R2 → M[100]”. The first move must be R1 → R2, otherwise R2 never gets the value. As printed, no option gives the same end. | Note `note-print` in `forwarding`, and the trick of the solution |
| `cse-2009-cs-28` | The question does not say whether a finished instruction blocks its stage. Blocking gives 25, which is no option. The key 23 counts with a waiting place beside each stage. | Note `note-buffer` in `uneven-stages`, and the trick of the solution |
| `cse-2026-1-cs-6` | WAR and WAW can cause hazards too in a machine that finishes out of order. The single key (read after write) holds for the plain in-order pipeline. | Example `ex-hurt` in `data-hazards`, and the trick of the solution |
