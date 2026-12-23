#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<long long> A(n), B(m);
    for (auto& x : A) cin >> x;
    for (auto& x : B) cin >> x;
    sort(A.begin(), A.end());
    sort(B.begin(), B.end());
    int i = 0, j = 0;
    long long best = LLONG_MAX;
    while (i < n && j < m) {
        best = min(best, llabs(A[i] - B[j]));
        if (A[i] < B[j]) i++;                        // A[i] met its closest partner
        else j++;
    }
    cout << best << '\n';
}
