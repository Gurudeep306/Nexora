#include <bits/stdc++.h>
using namespace std;

int main() {
    int m;
    cin >> m;
    string out;
    for (int sub = m; ; sub = (sub - 1) & m) {   // next smaller submask
        out += to_string(sub) + '\n';
        if (sub == 0) break;
    }
    cout << out;
}
