#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; scanf("%d", &n);
    vector<int> a(n);
    int total = 0;
    for (auto& x : a) { scanf("%d", &x); total += x; }
    vector<char> can(total + 1, 0);
    can[0] = 1;
    for (int x : a)
        for (int s = total; s >= x; s--) if (can[s - x]) can[s] = 1;
    for (int s = total / 2; s >= 0; s--)            // the reachable sum nearest the middle
        if (can[s]) { printf("%d\n", total - 2 * s); break; }
}
