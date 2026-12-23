#include <bits/stdc++.h>
using namespace std;

int main() {
    int k, q;
    scanf("%d %d", &k, &q);
    vector<long long> a(k);
    int head = 0, size = 0;
    string out;
    char op[12];
    while (q--) {
        scanf("%11s", op);
        string s = op;
        if (s == "pushFront" || s == "pushBack") {
            long long x;
            scanf("%lld", &x);
            if (size == k) { out += "FULL\n"; continue; }
            if (s == "pushFront") { head = (head - 1 + k) % k; a[head] = x; }   // step back, wrapping
            else a[(head + size) % k] = x;
            size++;
        } else if (size == 0) {
            out += "EMPTY\n";
        } else if (s == "popFront") {
            out += to_string(a[head]) + "\n";
            head = (head + 1) % k;
            size--;
        } else if (s == "popBack") {
            out += to_string(a[(head + size - 1) % k]) + "\n";
            size--;
        } else if (s == "front") {
            out += to_string(a[head]) + "\n";
        } else {
            out += to_string(a[(head + size - 1) % k]) + "\n";
        }
    }
    fputs(out.empty() ? "NONE\n" : out.c_str(), stdout);
}
