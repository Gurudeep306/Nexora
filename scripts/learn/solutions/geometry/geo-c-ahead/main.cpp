#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    long long ox, oy, dx, dy;
    int q;
    cin >> ox >> oy >> dx >> dy >> q;
    long long ux = dx - ox, uy = dy - oy;          // the direction you face
    string out;
    while (q--) {
        long long px, py;
        cin >> px >> py;
        long long d = ux * (px - ox) + uy * (py - oy);   // dot product with O→P
        out += d > 0 ? "AHEAD\n" : d < 0 ? "BEHIND\n" : "SIDE\n";
    }
    cout << out;
}
