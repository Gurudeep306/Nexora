#include <bits/stdc++.h>
using namespace std;

int n;
long long k, a[20], cnt = 0;

void go(int i, long long sum) {          // decide player i: out, then in
    if (i == n) { if (sum == k) cnt++; return; }
    go(i + 1, sum);
    go(i + 1, sum + a[i]);
}

int main() {
    cin >> n >> k;
    for (int i = 0; i < n; i++) cin >> a[i];
    go(0, 0);
    if (k == 0) cnt--;                    // the empty group does not count
    cout << cnt << '\n';
}
