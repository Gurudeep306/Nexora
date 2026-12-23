#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    long long inv = 0;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (a[i] > a[j]) inv++;
    int newMin = 0;
    long long m = a[0];
    for (int i = 1; i < n; i++) if (a[i] < m) { newMin++; m = a[i]; }   // these keys reach the front
    cout << inv + (n - 1) - newMin << '\n';
}
