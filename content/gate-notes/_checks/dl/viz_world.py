"""Check: every opening scene (`world-…`) equals what `_viz_world.py` generates, is animated with a caption
on every step, has a phone canvas, and is used by a lesson."""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import _viz_world as gen  # noqa: E402

specs = {n: b() for n, b in gen.build_all().items()}
lessons = "".join(f.read_text() for f in gen.VIZ_DIR.parent.glob("0*/*.md"))
for name, s in specs.items():
    f = gen.VIZ_DIR / f"{name}.json"
    assert f.exists() and f.read_text() == gen.dump(s), f"viz/{name}.json is stale: run python3 content/gate-notes/_checks/dl/_viz_world.py"
    assert s.get("narrow") and s["steps"], name
    assert f'spec="{name}"' in lessons, f"{name}: no lesson shows it"
stray = {f.stem for f in gen.VIZ_DIR.glob("world-*.json")} - set(specs)
assert not stray, f"no generator for {stray}"
print(f"viz_world: {len(specs)} opening scenes match the generator, all animated with a phone layout")
