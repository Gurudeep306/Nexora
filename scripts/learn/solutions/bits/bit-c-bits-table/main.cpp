#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> bits(n + 1, 0);
    for (int i = 1; i <= n; i++) bits[i] = bits[i >> 1] + (i & 1);   // drop the last bit, add it back
    string out;
    for (int i = 0; i <= n; i++) { out += to_string(bits[i]); out += i < n ? ' ' : '\n'; }
    cout << out;
}
