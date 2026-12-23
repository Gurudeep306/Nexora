#include <bits/stdc++.h>
using namespace std;

int main() {
    string a, b; cin >> a >> b;
    int need[26] = {0};
    for (char c : b) need[c - 'a']++;
    int missing = b.size(), left = 0, bestL = -1, bestLen = INT_MAX;
    for (int r = 0; r < (int)a.size(); r++) {
        if (need[a[r] - 'a']-- > 0) missing--;               // a needed copy arrived
        if (missing == 0) {
            while (need[a[left] - 'a'] < 0) need[a[left++] - 'a']++;   // drop extras on the left
            if (r - left + 1 < bestLen) { bestLen = r - left + 1; bestL = left; }   // strictly shorter
            need[a[left++] - 'a']++; missing++;              // break it and look further
        }
    }
    cout << (bestL < 0 ? string("-") : a.substr(bestL, bestLen)) << "\n";
}
