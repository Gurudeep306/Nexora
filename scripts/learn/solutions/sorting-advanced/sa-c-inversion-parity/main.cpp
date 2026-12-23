#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<int> p(n + 1);
    for (int i = 1; i <= n; i++) scanf("%d", &p[i]);
    vector<char> seen(n + 1, 0);
    int cycles = 0;
    for (int i = 1; i <= n; i++) {
        if (seen[i]) continue;
        cycles++;
        for (int j = i; !seen[j]; j = p[j]) seen[j] = 1;
    }
    puts((n - cycles) % 2 == 0 ? "EVEN" : "ODD");
}
