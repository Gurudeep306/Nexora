#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<string> rows(n);
    for (auto &r : rows) cin >> r;
    vector<char> seen(n, 0);
    int count = 0;
    for (int s = 0; s < n; s++) {
        if (seen[s]) continue;
        count++;
        seen[s] = 1;
        vector<int> st = {s};
        while (!st.empty()) {
            int u = st.back();
            st.pop_back();
            for (int v = 0; v < n; v++)  // neighbours of u = the 1s in row u
                if (rows[u][v] == '1' && !seen[v]) { seen[v] = 1; st.push_back(v); }
        }
    }
    cout << count << '\n';
    return 0;
}
