#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; scanf("%d", &n);
    vector<int> tails;
    for (int i = 0; i < n; i++) {
        int x; scanf("%d", &x);
        auto it = upper_bound(tails.begin(), tails.end(), x);   // first tail > x
        if (it == tails.end()) tails.push_back(x);
        else *it = x;
    }
    printf("%zu\n", tails.size());
}
