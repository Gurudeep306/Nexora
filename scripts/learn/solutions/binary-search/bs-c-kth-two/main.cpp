#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m, q;
    scanf("%d", &n);
    vector<long long> A(n);
    for (auto& x : A) scanf("%lld", &x);
    scanf("%d", &m);
    vector<long long> B(m);
    for (auto& x : B) scanf("%lld", &x);
    if (A.size() > B.size()) swap(A, B);
    int a = A.size(), b = B.size();
    const long long NEG = LLONG_MIN / 4, POS = LLONG_MAX / 4;
    scanf("%d", &q);
    string out;
    while (q--) {
        int k;
        scanf("%d", &k);
        int lo = max(0, k - b), hi = min(k, a);
        while (true) {
            int i = (lo + hi) / 2, j = k - i;
            long long aL = i ? A[i - 1] : NEG, aR = i < a ? A[i] : POS;
            long long bL = j ? B[j - 1] : NEG, bR = j < b ? B[j] : POS;
            if (aL > bR) hi = i - 1;
            else if (bL > aR) lo = i + 1;
            else { out += to_string(max(aL, bL)); out += '\n'; break; }
        }
    }
    fputs(out.c_str(), stdout);
}
