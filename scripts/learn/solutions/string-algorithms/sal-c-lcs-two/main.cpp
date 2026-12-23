#include <bits/stdc++.h>
using namespace std;

// Suffix array by prefix doubling with counting sort (cyclic shifts of s + '$').
vector<int> suffixArray(string s) {
    s += '$';                                  // smaller than every letter
    int n = s.size(), classes = 1;
    vector<int> p(n), c(n), cnt(max(256, n), 0), pn(n), cn(n);
    for (int i = 0; i < n; i++) cnt[(unsigned char)s[i]]++;
    for (int i = 1; i < 256; i++) cnt[i] += cnt[i - 1];
    for (int i = 0; i < n; i++) p[--cnt[(unsigned char)s[i]]] = i;
    c[p[0]] = 0;
    for (int i = 1; i < n; i++) {
        if (s[p[i]] != s[p[i - 1]]) classes++;
        c[p[i]] = classes - 1;
    }
    for (int h = 1; h < n; h <<= 1) {
        // sorted by the second half already: shift each start back by h
        for (int i = 0; i < n; i++) pn[i] = (p[i] - h + n) % n;
        fill(cnt.begin(), cnt.begin() + classes, 0);
        for (int i = 0; i < n; i++) cnt[c[pn[i]]]++;
        for (int i = 1; i < classes; i++) cnt[i] += cnt[i - 1];
        for (int i = n - 1; i >= 0; i--) p[--cnt[c[pn[i]]]] = pn[i];   // stable by the first half
        cn[p[0]] = 0;
        classes = 1;
        for (int i = 1; i < n; i++) {
            if (c[p[i]] != c[p[i - 1]] || c[(p[i] + h) % n] != c[(p[i - 1] + h) % n]) classes++;
            cn[p[i]] = classes - 1;
        }
        c.swap(cn);
        if (classes == n) break;
    }
    p.erase(p.begin());                        // drop the suffix "$"
    return p;
}

// Kasai: lcp[r] = common prefix of the suffixes at sorted positions r-1 and r.
vector<int> lcpArray(const string& s, const vector<int>& sa) {
    int n = s.size(), h = 0;
    vector<int> rank(n), lcp(n, 0);
    for (int r = 0; r < n; r++) rank[sa[r]] = r;
    for (int i = 0; i < n; i++) {
        if (rank[i] == 0) { h = 0; continue; }
        int j = sa[rank[i] - 1];
        while (i + h < n && j + h < n && s[i + h] == s[j + h]) h++;
        lcp[rank[i]] = h;
        if (h > 0) h--;
    }
    return lcp;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string s;
    cin >> s;
    string b;
    cin >> b;
    int n = s.size();
    s += '{';   // sorts after every letter and occurs once
    s += b;
    vector<int> sa = suffixArray(s), lcp = lcpArray(s, sa);
    int best = 0;
    for (int r = 1; r < (int)s.size(); r++)
        if ((sa[r] < n) != (sa[r - 1] < n)) best = max(best, lcp[r]);   // neighbours from different strings
    cout << best << '\n';
}
