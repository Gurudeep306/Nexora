#include <bits/stdc++.h>
using namespace std;

int main() {
    long long n;
    cin >> n;
    cout << (n % 2 == 0 ? "Even" : "Odd") << "\n";   // == 0 works for negatives
    return 0;
}
