#include <bits/stdc++.h>
using namespace std;

vector<long long> a;

bool isSorted(int i) {
    if (i >= (int)a.size() - 1) return true;    // 0 or 1 elements left
    return a[i] <= a[i + 1] && isSorted(i + 1);
}

int main() {
    int n;
    cin >> n;
    a.resize(n);
    for (auto &x : a) cin >> x;
    cout << (isSorted(0) ? "YES" : "NO") << "\n";
}
