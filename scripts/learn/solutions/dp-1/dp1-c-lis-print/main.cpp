#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; scanf("%d", &n);
    vector<long long> a(n);
    for (auto& x : a) scanf("%lld", &x);
    vector<int> from(n, 1);                          // longest run starting at i
    for (int i = n - 1; i >= 0; i--)
        for (int j = i + 1; j < n; j++)
            if (a[j] > a[i]) from[i] = max(from[i], from[j] + 1);
    int L = *max_element(from.begin(), from.end());
    vector<long long> out;
    int prev = -1;
    for (int need = L; need >= 1; need--) {          // smallest value that can still finish
        int pick = -1;
        for (int j = prev + 1; j < n; j++)
            if (from[j] == need && (prev < 0 || a[j] > a[prev]) && (pick < 0 || a[j] < a[pick])) pick = j;
        out.push_back(a[pick]);
        prev = pick;
    }
    printf("%d\n", L);
    for (int i = 0; i < L; i++) printf("%lld%c", out[i], i + 1 < L ? ' ' : '\n');
}
