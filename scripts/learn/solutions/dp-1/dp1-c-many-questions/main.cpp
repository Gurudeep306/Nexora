#include <bits/stdc++.h>
using namespace std;

int main() {
    const long long MOD = 1000000007;
    int q; scanf("%d", &q);
    vector<int> ns(q);
    for (auto& x : ns) scanf("%d", &x);
    int top = *max_element(ns.begin(), ns.end());
    vector<long long> ways(top + 1, 0);
    ways[0] = 1;
    for (int i = 1; i <= top; i++)
        for (int s = 1; s <= 3 && s <= i; s++) ways[i] = (ways[i] + ways[i - s]) % MOD;
    string out;
    for (int x : ns) out += to_string(ways[x]) + "\n";    // each answer is one lookup
    fputs(out.c_str(), stdout);
}
