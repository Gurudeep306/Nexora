#include <bits/stdc++.h>
using namespace std;

long long floorDiv(long long a, long long b) {      // division rounded toward -infinity
    long long q = a / b;
    if (a % b != 0 && (a < 0) != (b < 0)) q--;
    return q;
}

int main() {
    int n, k;
    scanf("%d %d", &n, &k);
    deque<long long> win;
    long long tot = 0;
    string out;
    for (int i = 0; i < n; i++) {
        long long x;
        scanf("%lld", &x);
        win.push_back(x);
        tot += x;
        if ((int)win.size() > k) { tot -= win.front(); win.pop_front(); }   // the oldest leaves
        out += to_string(floorDiv(tot, win.size()));
        out += i + 1 == n ? '\n' : ' ';
    }
    fputs(out.c_str(), stdout);
}
