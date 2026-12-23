#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    ll ax, ay, bx, by;
    int n;
    cin >> ax >> ay >> bx >> by >> n;
    ll ux = bx - ax, uy = by - ay;
    int left = 0, right = 0, on = 0;
    for (int i = 0; i < n; i++) {
        ll px, py;
        cin >> px >> py;
        ll c = ux * (py - ay) - uy * (px - ax);    // orient(A, B, P)
        if (c > 0) left++;
        else if (c < 0) right++;
        else on++;
    }
    cout << left << ' ' << right << ' ' << on << '\n';
}
