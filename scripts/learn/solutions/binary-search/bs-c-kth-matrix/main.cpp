#include <bits/stdc++.h>
using namespace std;

int r, c;
vector<vector<long long>> M;

long long countLE(long long x) {
    int i = r - 1, j = 0;
    long long cnt = 0;
    while (i >= 0 && j < c) {
        if (M[i][j] <= x) { cnt += i + 1; j++; }
        else i--;
    }
    return cnt;
}

int main() {
    long long k;
    scanf("%d %d %lld", &r, &c, &k);
    M.assign(r, vector<long long>(c));
    for (auto& row : M) for (auto& x : row) scanf("%lld", &x);
    long long lo = M[0][0], hi = M[r - 1][c - 1];
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        if (countLE(mid) >= k) hi = mid; else lo = mid + 1;
    }
    printf("%lld\n", lo);
}
