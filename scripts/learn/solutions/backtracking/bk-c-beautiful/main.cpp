#include <bits/stdc++.h>
using namespace std;

int n;
bool used[20];

long long go(int pos) {
    if (pos > n) return 1;
    long long total = 0;
    for (int v = 1; v <= n; v++) {
        if (used[v] || (v % pos != 0 && pos % v != 0)) continue;   // rule checked now
        used[v] = true;
        total += go(pos + 1);
        used[v] = false;
    }
    return total;
}

int main() {
    cin >> n;
    cout << go(1) << "\n";
}
