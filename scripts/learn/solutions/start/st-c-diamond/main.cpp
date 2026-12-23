#include <bits/stdc++.h>
using namespace std;

int n;
string row(int i) { return string(n - i, ' ') + string(2 * i - 1, '*'); }

int main() {
    cin >> n;
    for (int i = 1; i <= n; i++) cout << row(i) << "\n";
    for (int i = n - 1; i >= 1; i--) cout << row(i) << "\n";
    return 0;
}
