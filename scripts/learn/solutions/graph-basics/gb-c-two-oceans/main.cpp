#include <bits/stdc++.h>
using namespace std;

int R, C;
vector<int> h;

// every cell reachable from the coast by stepping to equal or higher neighbours
vector<char> climb(const vector<int> &starts) {
    vector<char> ok(R * C, 0);
    vector<int> st;
    for (int i : starts)
        if (!ok[i]) { ok[i] = 1; st.push_back(i); }
    while (!st.empty()) {
        int u = st.back();
        st.pop_back();
        int r = u / C, c = u % C;
        int nb[4], k = 0;
        if (r > 0) nb[k++] = u - C;
        if (r < R - 1) nb[k++] = u + C;
        if (c > 0) nb[k++] = u - 1;
        if (c < C - 1) nb[k++] = u + 1;
        for (int j = 0; j < k; j++)
            if (!ok[nb[j]] && h[nb[j]] >= h[u]) { ok[nb[j]] = 1; st.push_back(nb[j]); }
    }
    return ok;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> R >> C;
    h.resize(R * C);
    for (auto &x : h) cin >> x;
    vector<int> ws, es;
    for (int c = 0; c < C; c++) { ws.push_back(c); es.push_back((R - 1) * C + c); }
    for (int r = 0; r < R; r++) { ws.push_back(r * C); es.push_back(r * C + C - 1); }
    auto west = climb(ws), east = climb(es);
    int count = 0;
    for (int i = 0; i < R * C; i++) count += west[i] && east[i];
    cout << count << '\n';
    return 0;
}
