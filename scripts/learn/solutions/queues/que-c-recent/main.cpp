#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<long long> t(n);
    for (auto &x : t) scanf("%lld", &x);
    int head = 0;                                  // the queue is t[head .. i]
    string out;
    for (int i = 0; i < n; i++) {
        while (t[head] < t[i] - 3000) head++;      // too old: leaves from the front
        out += to_string(i - head + 1);
        out += i + 1 == n ? '\n' : ' ';
    }
    fputs(out.c_str(), stdout);
}
