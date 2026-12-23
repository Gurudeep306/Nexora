# Which lesson animation the Solve page plays under each editorial.
VIZ = {
    'topo-c-valid-order': 'topo-order-check',
    'topo-c-first-tasks': 'topo-kahn',
    'topo-c-sink-walk': 'topo-sink-walk',
    'topo-c-can-finish': 'topo-kahn-cycle',
    'topo-c-count-done': 'topo-kahn-cycle',
    'topo-c-course-order': 'topo-kahn-heap',
    'topo-c-unique-order': 'topo-kahn',
    'topo-c-dfs-finish': 'topo-dfs',
    'topo-c-back-edges': 'topo-cycle-report',
    'topo-c-reach-count': 'topo-dfs',
    'topo-c-semesters': 'topo-semesters',
    'topo-c-project-time': 'topo-critical',
    'topo-c-first-stuck': 'topo-kahn-cycle',
    'topo-c-alien-order': 'topo-alien',
    'topo-c-install': 'topo-kahn-heap',
    'topo-c-longest-path': 'topo-longest',
    'topo-c-count-paths': 'topo-count-paths',
    'topo-c-best-route': 'topo-longest',
    'topo-c-dag-shortest': 'topo-dag-shortest',
    'topo-c-route-print': 'topo-longest',
    'topo-c-score-path': 'topo-longest',
}

_by_slug = {p['slug']: p for p in problems}
for _slug, _algo in VIZ.items():
    assert _slug in _by_slug, f'p9_viz: unknown problem {_slug}'
    _by_slug[_slug]['viz'] = {'algo': _algo}
