#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, q;
    scanf("%d %d", &n, &q);
    vector<long long> a(n);
    int t1 = -1, t2 = n;                 // stack 1 grows right, stack 2 grows left
    string out;
    char op[8];
    while (q--) {
        int k;
        scanf("%7s %d", op, &k);
        if (op[1] == 'u') {
            long long x;
            scanf("%lld", &x);
            if (t1 + 1 == t2) out += "FULL\n";       // the two tops have met
            else if (k == 1) a[++t1] = x;
            else a[--t2] = x;
        } else if (k == 1) {
            if (t1 < 0) out += "EMPTY\n";
            else out += to_string(a[t1--]) + "\n";
        } else {
            if (t2 >= n) out += "EMPTY\n";
            else out += to_string(a[t2++]) + "\n";
        }
    }
    fputs(out.empty() ? "NONE\n" : out.c_str(), stdout);
}
