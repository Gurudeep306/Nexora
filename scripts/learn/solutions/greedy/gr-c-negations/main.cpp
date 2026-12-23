#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; long long k;
    cin >> n >> k;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    sort(a.begin(), a.end());
    for (int i = 0; i < n && k > 0 && a[i] < 0; i++) { a[i] = -a[i]; k--; }   // most negative first
    long long sum = accumulate(a.begin(), a.end(), 0LL);
    if (k % 2 == 1) sum -= 2 * *min_element(a.begin(), a.end());   // one flip must stay
    cout << sum << "\n";
}
