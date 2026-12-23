#include <bits/stdc++.h>
using namespace std;

int main() {
    int q;
    scanf("%d", &q);
    unordered_map<long long, int> freq;
    freq.reserve(q * 2 + 1);
    vector<vector<long long>> group(1);           // group[f] = stack of values at level f
    int maxf = 0;
    string out;
    char op[8];
    while (q--) {
        scanf("%7s", op);
        if (op[1] == 'u') {
            long long x;
            scanf("%lld", &x);
            int f = ++freq[x];
            if (f == (int)group.size()) group.push_back({});
            group[f].push_back(x);                // a fresh copy on its new level
            maxf = max(maxf, f);
        } else if (maxf == 0) {
            out += "EMPTY\n";
        } else {
            long long x = group[maxf].back();
            group[maxf].pop_back();
            freq[x]--;
            if (group[maxf].empty()) maxf--;
            out += to_string(x) + "\n";
        }
    }
    fputs(out.c_str(), stdout);
}
