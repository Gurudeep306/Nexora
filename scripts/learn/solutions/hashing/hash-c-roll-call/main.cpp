#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q;
    cin >> q;
    unordered_map<string, int> cnt;
    cnt.reserve(2 * q);
    string name, out;
    while (q--) {
        cin >> name;
        int& c = cnt[name];                 // creates 0 the first time
        out += to_string(c);
        out += '\n';
        c++;
    }
    cout << out;
}
