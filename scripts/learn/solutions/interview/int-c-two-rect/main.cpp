#include <bits/stdc++.h>
using namespace std;

int main() {
    long long ax1, ay1, ax2, ay2, bx1, by1, bx2, by2;
    cin >> ax1 >> ay1 >> ax2 >> ay2 >> bx1 >> by1 >> bx2 >> by2;
    long long a = (ax2 - ax1) * (ay2 - ay1), b = (bx2 - bx1) * (by2 - by1);   // up to 4e18 each
    long long w = max(0LL, min(ax2, bx2) - max(ax1, bx1));                     // overlap, or 0
    long long h = max(0LL, min(ay2, by2) - max(ay1, by1));
    cout << a - w * h + b << '\n';      // subtract before adding so no step passes 2^63
}
