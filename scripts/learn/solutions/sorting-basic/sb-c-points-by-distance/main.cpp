#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<array<long long, 3>> p(n);                  // (squared distance, x, y)
    for (auto& q : p) { cin >> q[1] >> q[2]; q[0] = q[1] * q[1] + q[2] * q[2]; }
    sort(p.begin(), p.end());
    string out;
    for (auto& q : p) out += to_string(q[1]) + ' ' + to_string(q[2]) + '\n';
    cout << out;
}
