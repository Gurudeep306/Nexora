#include <bits/stdc++.h>
using namespace std;

bool armstrong(long long n) {
    int k = 0;
    for (long long m = n; m > 0; m /= 10) k++;
    long long sum = 0;
    for (long long m = n; m > 0; m /= 10) {
        long long d = m % 10, p = 1;
        for (int i = 0; i < k; i++) p *= d;
        sum += p;
    }
    return sum == n;
}

int main() {
    long long a, b; cin >> a >> b;
    vector<long long> found;
    for (long long x = a; x <= b; x++) if (armstrong(x)) found.push_back(x);
    if (found.empty()) { cout << -1 << "\n"; return 0; }
    for (size_t i = 0; i < found.size(); i++) cout << found[i] << (i + 1 < found.size() ? ' ' : '\n');
}
