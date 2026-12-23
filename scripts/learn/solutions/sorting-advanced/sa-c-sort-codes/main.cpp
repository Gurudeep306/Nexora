#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, L;
    cin >> n >> L;
    vector<string> a(n), out(n);
    for (auto& s : a) cin >> s;
    for (int p = L - 1; p >= 0; p--) {       // LSD radix sort, 128 buckets
        int cnt[129] = {0};
        for (auto& s : a) cnt[(unsigned char)s[p] + 1]++;
        for (int c = 1; c <= 128; c++) cnt[c] += cnt[c - 1];
        for (auto& s : a) out[cnt[(unsigned char)s[p]]++] = s;
        swap(a, out);
    }
    string res;
    for (auto& s : a) { res += s; res += '\n'; }
    fputs(res.c_str(), stdout);
}
