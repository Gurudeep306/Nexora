#include <bits/stdc++.h>
using namespace std;

long long fact(int n) {
    if (n <= 1) return 1;          // base case
    return n * fact(n - 1);        // trust the smaller call
}

int main() {
    int n;
    cin >> n;
    cout << fact(n) << "\n";
}
