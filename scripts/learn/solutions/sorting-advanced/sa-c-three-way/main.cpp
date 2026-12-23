#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<long long> a(n);
    for (auto& x : a) scanf("%lld", &x);
    long long v = a[0];
    int lt = 0, i = 0, gt = n - 1;
    while (i <= gt) {
        if (a[i] < v) swap(a[lt++], a[i++]);
        else if (a[i] > v) swap(a[i], a[gt--]);
        else i++;
    }
    string s = to_string(lt) + " " + to_string(gt) + "\n";
    for (int k = 0; k < n; k++) { if (k) s += ' '; s += to_string(a[k]); }
    puts(s.c_str());
}
