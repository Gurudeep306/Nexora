#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<long long> v(n);
    for (auto& x : v) scanf("%lld", &x);
    vector<long long> best(n + 1, 0);                  // best[n] = 0: nothing left
    for (int i = n - 1; i >= 0; i--) {
        long long take = 0, b = LLONG_MIN;
        for (int k = 1; k <= 3 && i + k <= n; k++) {
            take += v[i + k - 1];
            b = max(b, take - best[i + k]);            // the opponent moves next
        }
        best[i] = b;
    }
    puts(best[0] > 0 ? "First" : best[0] < 0 ? "Second" : "Tie");
}
