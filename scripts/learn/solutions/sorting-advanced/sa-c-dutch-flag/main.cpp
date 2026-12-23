#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<int> a(n);
    for (auto& x : a) scanf("%d", &x);
    int lt = 0, i = 0, gt = n - 1;
    while (i <= gt) {
        if (a[i] == 0) swap(a[lt++], a[i++]);
        else if (a[i] == 2) swap(a[i], a[gt--]);
        else i++;
    }
    string s;
    for (int k = 0; k < n; k++) { if (k) s += ' '; s += char('0' + a[k]); }
    puts(s.c_str());
}
