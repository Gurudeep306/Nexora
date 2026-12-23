#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    queue<long long> q, first;
    for (int i = 0; i < n; i++) { long long x; scanf("%lld", &x); q.push(x); }
    for (int i = 0; i < n / 2; i++) { first.push(q.front()); q.pop(); }   // first half waits apart
    for (int i = 0; i < n / 2; i++) {
        q.push(first.front()); first.pop();      // a_i to the back
        q.push(q.front()); q.pop();              // then b_i to the back
    }
    string out;
    while (!q.empty()) { out += to_string(q.front()); q.pop(); out += q.empty() ? '\n' : ' '; }
    fputs(out.c_str(), stdout);
}
