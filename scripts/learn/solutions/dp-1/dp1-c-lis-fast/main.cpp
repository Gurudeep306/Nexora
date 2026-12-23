#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; scanf("%d", &n);
    vector<int> tails;                              // smallest end of a run of each length
    for (int i = 0; i < n; i++) {
        int x; scanf("%d", &x);
        auto it = lower_bound(tails.begin(), tails.end(), x);   // first tail >= x
        if (it == tails.end()) tails.push_back(x);  // x extends the longest run
        else *it = x;                               // a run of that length can end lower
    }
    printf("%zu\n", tails.size());
}
