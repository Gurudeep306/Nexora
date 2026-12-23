#include <bits/stdc++.h>
using namespace std;

int main() {
    long long y;
    cin >> y;
    bool leap = (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
    cout << (leap ? "YES" : "NO") << "\n";
    return 0;
}
