#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    string out;
    for (int i = 0; i < (1 << n); i++) {
        int g = i ^ (i >> 1);                       // neighbours differ in one bit
        for (int b = n - 1; b >= 0; b--) out += (g >> b & 1) ? '1' : '0';
        out += '\n';
    }
    cout << out;
}
