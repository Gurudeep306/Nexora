#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<int> a(n);
    for (auto& x : a) scanf("%d", &x);
    int k = *max_element(a.begin(), a.end());
    vector<int> start(k + 2, 0), out(n);
    for (int x : a) start[x + 1]++;
    for (int v = 1; v <= k + 1; v++) start[v] += start[v - 1];
    for (int i = 0; i < n; i++) out[start[a[i]]++] = i + 1;
    string s;
    for (int i = 0; i < n; i++) { if (i) s += ' '; s += to_string(out[i]); }
    puts(s.c_str());
}
