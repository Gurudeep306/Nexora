#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, q;
    scanf("%d %d", &n, &q);
    vector<int> a(n);
    for (auto& x : a) scanf("%d", &x);
    int lo = 0, hi = n - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < a[mid + 1]) lo = mid + 1; else hi = mid;
    }
    int p = lo;
    string out;
    while (q--) {
        int x;
        scanf("%d", &x);
        int ans = -1;
        lo = 0, hi = p;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (a[mid] == x) { ans = mid; break; }
            if (a[mid] < x) lo = mid + 1; else hi = mid - 1;
        }
        if (ans < 0) {
            lo = p + 1, hi = n - 1;
            while (lo <= hi) {
                int mid = lo + (hi - lo) / 2;
                if (a[mid] == x) { ans = mid; break; }
                if (a[mid] > x) lo = mid + 1; else hi = mid - 1;
            }
        }
        out += to_string(ans);
        out += '\n';
    }
    fputs(out.c_str(), stdout);
}
