#include <bits/stdc++.h>
using namespace std;

// node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
int n;
vector<long long> val;
vector<int> L, R;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n;
    val.assign(n + 1, 0);
    L.assign(n + 1, 0);
    R.assign(n + 1, 0);
    for (int i = 1; i <= n; i++) cin >> val[i] >> L[i] >> R[i];
    long long k;
    cin >> k;
    long long seen = 0;
    int cur = 1;
    while (cur) {
        if (L[cur] == 0) {
            if (++seen == k) { cout << val[cur] << '\n'; return 0; }
            cur = R[cur];
            continue;
        }
        int pre = L[cur];
        while (R[pre] && R[pre] != cur) pre = R[pre];
        if (R[pre] == 0) {
            R[pre] = cur;  // thread back to cur
            cur = L[cur];
        } else {
            R[pre] = 0;  // left side done: remove the thread
            if (++seen == k) { cout << val[cur] << '\n'; return 0; }
            cur = R[cur];
        }
    }
    return 0;
}
