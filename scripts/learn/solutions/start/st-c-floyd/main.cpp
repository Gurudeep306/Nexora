#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    int k = 1;                       // never reset: rows continue the count
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= i; j++) cout << k++ << (j < i ? ' ' : '\n');
    return 0;
}
