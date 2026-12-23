#include <bits/stdc++.h>
using namespace std;

string out;

void hanoi(int n, char from, char via, char to) {
    if (n == 0) return;
    hanoi(n - 1, from, to, via);       // clear the way
    out += from; out += ' '; out += to; out += '\n';
    hanoi(n - 1, via, from, to);       // bring them back on top
}

int main() {
    int n;
    cin >> n;
    hanoi(n, 'A', 'B', 'C');
    cout << (1 << n) - 1 << "\n" << out;
}
