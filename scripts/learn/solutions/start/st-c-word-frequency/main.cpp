#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    map<string, int> count;          // a sorted map: keys come out in dictionary order
    for (int i = 0; i < n; i++) {
        string w;
        cin >> w;
        count[w]++;
    }
    for (auto& [w, c] : count) cout << w << " " << c << "\n";
    return 0;
}
