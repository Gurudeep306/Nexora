#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    cin >> s;
    int n = s.size();
    vector<int> below(n, 0), cur(n, 0);                     // row i + 1 and row i
    for (int i = n - 1; i >= 0; i--) {
        cur[i] = 0;
        for (int j = i + 1; j < n; j++)
            cur[j] = s[i] == s[j] ? (j - 1 >= i + 1 ? below[j - 1] : 0)   // ends already mirror
                                  : 1 + min(below[j], cur[j - 1]);         // give one end a partner
        swap(below, cur);
    }
    cout << below[n - 1] << "\n";
}
