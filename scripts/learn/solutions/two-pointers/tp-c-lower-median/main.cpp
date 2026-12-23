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
    int need = (n + m + 1) / 2, i = 0, j = 0;
    long long v = 0;
    for (int step = 0; step < need; step++) {        // stop at the middle: no output array
        if (j == m || (i < n && A[i] <= B[j])) v = A[i++];
        else v = B[j++];
    }
    cout << v << '\n';
}
