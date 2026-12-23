#include <bits/stdc++.h>
using namespace std;

int main() {
    string a, b;
    cin >> a >> b;
    bool ok = a.size() == b.size() && (a + a).find(b) != string::npos;
    cout << (ok ? "YES" : "NO") << '\n';
}
