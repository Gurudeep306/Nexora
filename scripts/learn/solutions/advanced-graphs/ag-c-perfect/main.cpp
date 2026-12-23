#include <bits/stdc++.h>
using namespace std;

// Kuhn's matching: give each left node a partner, moving earlier partners
// along an augmenting path when they have another choice.
vector<int> mStart, mTo, owner_, seenAt;
int stamp_ = 0;

bool tryKuhn(int u) {
    for (int j = mStart[u]; j < mStart[u + 1]; j++) {
        int v = mTo[j];
        if (seenAt[v] == stamp_) continue;
        seenAt[v] = stamp_;
        if (owner_[v] == -1 || tryKuhn(owner_[v])) { owner_[v] = u; return true; }
    }
    return false;
}

// eu[i] (left, 0-based) may pair with ev[i] (right, 0-based)
int maxMatching(int nl, int nr, const vector<int>& eu, const vector<int>& ev) {
    mStart.assign(nl + 1, 0);
    mTo.assign(eu.size(), 0);
    for (int a : eu) mStart[a + 1]++;
    for (int u = 0; u < nl; u++) mStart[u + 1] += mStart[u];
    vector<int> pos(mStart.begin(), mStart.end() - 1);
    for (size_t i = 0; i < eu.size(); i++) mTo[pos[eu[i]]++] = ev[i];
    owner_.assign(nr, -1);
    seenAt.assign(nr, 0);
    int res = 0;
    for (int u = 0; u < nl; u++) {
        stamp_++;
        if (tryKuhn(u)) res++;
    }
    return res;
}

int main() {
    int nl, nr, m;
    if (scanf("%d %d %d", &nl, &nr, &m) != 3) return 0;
    vector<int> eu(m), ev(m);
    for (int i = 0; i < m; i++) {
        if (scanf("%d %d", &eu[i], &ev[i]) != 2) return 0;
        eu[i]--; ev[i]--;
    }
    int best = maxMatching(nl, nr, eu, ev);
    puts(best == nl ? "YES" : "NO");
}
