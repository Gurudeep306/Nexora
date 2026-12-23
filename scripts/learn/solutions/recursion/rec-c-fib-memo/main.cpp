#include <bits/stdc++.h>
using namespace std;

long long memo[95];

long long fib(int i) {
    if (i < 2) return i;
    if (memo[i] != -1) return memo[i];          // asked before: look it up
    return memo[i] = fib(i - 1) + fib(i - 2);   // first time: compute and keep
}

int main() {
    int n;
    cin >> n;
    memset(memo, -1, sizeof memo);
    cout << fib(n) << "\n";
}
