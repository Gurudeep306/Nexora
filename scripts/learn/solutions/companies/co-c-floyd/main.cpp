#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; cin >> n;
    int k = 1;                                          // the next number to print
    for (int i = 1; i <= n; i++)
        for (int j = 0; j < i; j++, k++) cout << k << (j + 1 < i ? ' ' : '\n');
}
