# Which lesson animation the Solve page plays under each editorial.
VIZ = {
    'gb-c-degrees': 'gb-degree',
    'gb-c-judge': 'gb-in-out',
    'gb-c-sources-sinks': 'gb-in-out',
    'gb-c-adj-list': 'gb-adj-list',
    'gb-c-adj-matrix': 'gb-adj-matrix',
    'gb-c-reverse': 'gb-adj-list',
    'gb-c-bfs-dist': 'gb-bfs',
    'gb-c-bfs-order': 'gb-bfs',
    'gb-c-shortest-path': 'gb-bfs-path',
    'gb-c-count-shortest': 'gb-bfs',
    'gb-c-dfs-order': 'gb-dfs-iter',
    'gb-c-reach': 'gb-dfs',
    'gb-c-reach-count': 'gb-dfs',
    'gb-c-ancestor': 'gb-dfs',
    'gb-c-components': 'gb-components',
    'gb-c-largest': 'gb-components',
    'gb-c-connect': 'gb-components',
    'gb-c-unreachable-pairs': 'gb-components',
    'gb-c-same-comp': 'gb-components',
    'gb-c-cycle-und': 'gb-cycle-undirected',
    'gb-c-is-tree': 'gb-cycle-undirected',
    'gb-c-cycle-dir': 'gb-cycle-directed',
    'gb-c-bipartite': 'gb-bipartite',
    'gb-c-two-teams': 'gb-bipartite',
    'gb-c-max-team': 'gb-bipartite',
    'gb-c-flood-fill': 'gb-islands',
    'gb-c-islands': 'gb-islands',
    'gb-c-max-island': 'gb-islands',
    'gb-c-distinct-islands': 'gb-islands',
    'gb-c-surrounded': 'gb-border-fill',
    'gb-c-enclaves': 'gb-border-fill',
    'gb-c-maze': 'gb-maze',
    'gb-c-rotting': 'gb-rotting',
    'gb-c-nearest-one': 'gb-multi-source',
    'gb-c-far-land': 'gb-multi-source',
    'gb-c-shortest-bridge': 'gb-multi-source',
    'gb-c-fire-escape': 'gb-multi-source',
}

for _p in problems:
    if _p['topic'] == T and _p['slug'] in VIZ:
        _p['viz'] = {'algo': VIZ[_p['slug']]}
_missing = set(VIZ) - {_p['slug'] for _p in problems}
assert not _missing, f'VIZ names unknown problems: {_missing}'
