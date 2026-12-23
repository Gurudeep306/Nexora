#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    string out;
    for (int mask = 1; mask < (1 << n); mask++) {
        bool first = true;
        for (int i = 0; i < n; i++)
            if (mask >> i & 1) {                       // item i+1 is in this subset
                if (!first) out += ' ';
                out += to_string(i + 1);
                first = false;
            }
        out += '\n';
    }
    cout << out;
}
