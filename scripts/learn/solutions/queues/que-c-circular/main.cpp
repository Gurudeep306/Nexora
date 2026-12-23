#include <bits/stdc++.h>
using namespace std;

int main() {
    int k, q;
    scanf("%d %d", &k, &q);
    vector<long long> a(k);
    int head = 0, size = 0;
    string out;
    char op[10];
    while (q--) {
        scanf("%9s", op);
        if (op[0] == 'e') {
            long long x;
            scanf("%lld", &x);
            if (size == k) out += "FULL\n";
            else a[(head + size++) % k] = x;          // next free cell, wrapping round
        } else if (size == 0) {
            out += "EMPTY\n";
        } else if (op[0] == 'd') {
            out += to_string(a[head]) + "\n";
            head = (head + 1) % k;
            size--;
        } else if (op[0] == 'f') {
            out += to_string(a[head]) + "\n";
        } else {
            out += to_string(a[(head + size - 1) % k]) + "\n";
        }
    }
    fputs(out.empty() ? "NONE\n" : out.c_str(), stdout);
}
