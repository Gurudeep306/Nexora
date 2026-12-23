#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m;
    scanf("%d", &n);
    vector<long long> A(n);
    for (auto& x : A) scanf("%lld", &x);
    scanf("%d", &m);
    vector<long long> B(m);
    for (auto& x : B) scanf("%lld", &x);
    if (A.size() > B.size()) swap(A, B);
    int a = A.size(), b = B.size(), half = (a + b + 1) / 2, lo = 0, hi = a;
    const long long NEG = LLONG_MIN / 4, POS = LLONG_MAX / 4;
    long long t = 0;
    while (lo <= hi) {
        int i = (lo + hi) / 2, j = half - i;
        long long aL = i ? A[i - 1] : NEG, aR = i < a ? A[i] : POS;
        long long bL = j ? B[j - 1] : NEG, bR = j < b ? B[j] : POS;
        if (aL > bR) hi = i - 1;
        else if (bL > aR) lo = i + 1;
        else { t = (a + b) % 2 ? 2 * max(aL, bL) : max(aL, bL) + min(aR, bR); break; }
    }
    if (t % 2 == 0) printf("%lld\n", t / 2);
    else printf("%s%lld.5\n", t < 0 ? "-" : "", llabs(t) / 2);
}
