#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    const int N = 1000000;
    vector<char> isPrime(N + 1, 1);
    isPrime[0] = isPrime[1] = 0;
    for (int p = 2; (long long)p * p <= N; p++)
        if (isPrime[p]) for (int x = p * p; x <= N; x += p) isPrime[x] = 0;   // cross out multiples
    vector<int> pi(N + 1, 0);
    for (int x = 1; x <= N; x++) pi[x] = pi[x - 1] + isPrime[x];             // primes <= x
    int q; cin >> q;
    string out;
    while (q--) {
        int a, b; cin >> a >> b;
        out += to_string(pi[b] - pi[a - 1]); out += '\n';
    }
    cout << out;
}
