#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    long long low, best = 0, x;
    cin >> low;
    for (int i = 1; i < n; i++) {
        cin >> x;
        if (x < low) low = x;                       // a cheaper day to buy
        else best = max(best, x - low);             // sell today
    }
    cout << best << '\n';
}
