#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, q;
    scanf("%d %d", &n, &q);
    vector<int> a(n);
    for (auto& x : a) scanf("%d", &x);
    string out;
    while (q--) {
        int x;
        scanf("%d", &x);
        int lo = 0, hi = n - 1;
        bool first = true;
        while (lo <= hi) {
            int mid = (lo + hi) / 2;
            if (!first) out += ' ';
            out += to_string(mid);
            first = false;
            if (a[mid] == x) break;
            if (a[mid] < x) lo = mid + 1;
            else hi = mid - 1;
        }
        out += '\n';
    }
    fputs(out.c_str(), stdout);
}
