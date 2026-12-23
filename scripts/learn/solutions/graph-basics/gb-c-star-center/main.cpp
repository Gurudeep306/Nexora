#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m, a, b, c, d;
    cin >> n >> m >> a >> b >> c >> d;
    // the centre is the only node shared by the first two edges
    cout << (a == c || a == d ? a : b) << '\n';
    return 0;
}
