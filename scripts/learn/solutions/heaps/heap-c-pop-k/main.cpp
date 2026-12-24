#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    cin >> n >> k;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    string out;
    for (int t = 0; t < k; t++) {
        out += (t ? " " : "") + to_string(a[0]);
        a[0] = a.back();                          // the last leaf fills the hole
        a.pop_back();
        int i = 0, m = a.size();
        while (true) {                            // sift down
            int c = 2 * i + 1;
            if (c >= m) break;
            if (c + 1 < m && a[c + 1] < a[c]) c++;
            if (!(a[c] < a[i])) break;
            swap(a[i], a[c]);
            i = c;
        }
    }
    cout << out << "\n";
    if (a.empty()) cout << "EMPTY\n";
    else {
        for (size_t i = 0; i < a.size(); i++) cout << (i ? " " : "") << a[i];
        cout << "\n";
    }
}
