#include <bits/stdc++.h>
using namespace std;

vector<int> out;

void go(int n) {
    if (n == 0) return;
    out.push_back(n);      // on the way down
    go(n - 1);
    out.push_back(n);      // on the way back up
}

int main() {
    int n;
    cin >> n;
    go(n);
    for (size_t i = 0; i < out.size(); i++) cout << out[i] << (i + 1 < out.size() ? ' ' : '\n');
}
