#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; scanf("%d", &n);
    vector<long long> a(n);
    for (auto& x : a) scanf("%lld", &x);
    vector<int> len(n, 1);                          // longest run ending exactly at i
    for (int i = 0; i < n; i++)
        for (int j = 0; j < i; j++)
            if (a[j] < a[i]) len[i] = max(len[i], len[j] + 1);
    printf("%d\n", *max_element(len.begin(), len.end()));
}
