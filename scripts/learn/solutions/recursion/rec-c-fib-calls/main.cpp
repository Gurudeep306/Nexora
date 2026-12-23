#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<long long> f(n + 2), c(n + 2);
    f[0] = 0; f[1] = 1; c[0] = c[1] = 1;
    for (int i = 2; i <= n; i++) {
        f[i] = f[i - 1] + f[i - 2];
        c[i] = 1 + c[i - 1] + c[i - 2];   // this call + both subtrees
    }
    cout << f[n] << " " << c[n] << "\n";
}
