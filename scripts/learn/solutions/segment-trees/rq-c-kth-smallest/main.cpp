#include <bits/stdc++.h>
using namespace std;

const int M = 1 << 20;                            // covers values up to 10^6
int fw[M + 1];
void add(int i, int d) { for (; i <= M; i += i & -i) fw[i] += d; }

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q;
    cin >> q;
    int total = 0;
    string out;
    while (q--) {
        char op;
        int x;
        cin >> op >> x;
        if (op == '+') { add(x, 1); total++; }
        else if (op == '-') { add(x, -1); total--; }
        else if (total < x) out += "-1\n";
        else {
            int pos = 0, k = x;
            for (int step = M; step > 0; step /= 2)              // Fenwick walk: largest pos with count(pos) < k
                if (pos + step <= M && fw[pos + step] < k) { pos += step; k -= fw[pos]; }
            out += to_string(pos + 1) + '\n';
        }
    }
    cout << out;
}
