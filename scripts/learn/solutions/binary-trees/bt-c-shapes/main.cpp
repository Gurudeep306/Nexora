#include <bits/stdc++.h>
using namespace std;

// node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
int n;
vector<long long> val;
vector<int> L, R;

int height(int x) { return x == 0 ? 0 : 1 + max(height(L[x]), height(R[x])); }

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n;
    val.assign(n + 1, 0);
    L.assign(n + 1, 0);
    R.assign(n + 1, 0);
    for (int i = 1; i <= n; i++) cin >> val[i] >> L[i] >> R[i];
    bool full = true;
    for (int i = 1; i <= n; i++)
        if ((L[i] == 0) != (R[i] == 0)) full = false;

    bool complete = true, gap = false;
    queue<int> q;
    q.push(1);
    while (!q.empty()) {
        int x = q.front(); q.pop();
        for (int c : {L[x], R[x]}) {
            if (c == 0) gap = true;
            else {
                if (gap) complete = false;   // a node after an empty slot
                q.push(c);
            }
        }
    }

    int h = height(1);
    bool perfect = h < 60 && (long long)n == (1LL << h) - 1;
    cout << (full ? "YES" : "NO") << '\n' << (complete ? "YES" : "NO") << '\n' << (perfect ? "YES" : "NO") << '\n';
    return 0;
}
