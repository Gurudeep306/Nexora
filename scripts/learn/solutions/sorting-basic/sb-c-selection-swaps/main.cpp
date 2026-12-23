#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    int swaps = 0;
    for (int i = 0; i + 1 < n; i++) {
        int m = i;
        for (int j = i + 1; j < n; j++) if (a[j] < a[m]) m = j;   // leftmost minimum
        if (m != i) { swap(a[i], a[m]); swaps++; }
    }
    cout << swaps << '\n';
}
