#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    cin >> n >> k;
    unordered_map<int, int> last;  // value -> latest index
    last.reserve(n * 2);
    bool found = false;
    for (int j = 0; j < n; j++) {
        int x;
        cin >> x;
        auto it = last.find(x);
        if (it != last.end() && j - it->second <= k) found = true;
        last[x] = j;
    }
    cout << (found ? "YES" : "NO") << '\n';
}
