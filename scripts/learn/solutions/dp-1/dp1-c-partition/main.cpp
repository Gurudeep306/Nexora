#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; scanf("%d", &n);
    vector<int> a(n);
    int total = 0;
    for (auto& x : a) { scanf("%d", &x); total += x; }
    if (total % 2) { puts("NO"); return 0; }
    int half = total / 2;
    vector<char> can(half + 1, 0);
    can[0] = 1;
    for (int x : a)
        for (int s = half; s >= x; s--) if (can[s - x]) can[s] = 1;
    puts(can[half] ? "YES" : "NO");                // the rest makes the other half
}
