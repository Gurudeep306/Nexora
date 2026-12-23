#include <bits/stdc++.h>
using namespace std;

int main() {
    string w;
    cin >> w;
    const string VOW = "aeiou";
    int first[32];
    fill(first, first + 32, INT_MIN);               // INT_MIN: mask not seen yet
    first[0] = -1;
    int mask = 0, best = 0;
    for (int j = 0; j < (int)w.size(); j++) {
        size_t v = VOW.find(w[j]);
        if (v != string::npos) mask ^= 1 << v;     // flip that vowel's parity
        if (first[mask] == INT_MIN) first[mask] = j;
        else best = max(best, j - first[mask]);
    }
    cout << best << '\n';
}
