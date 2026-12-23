#include <bits/stdc++.h>
using namespace std;

int main() {
    long long a;
    cin >> a;
    const long long notes[] = {2000, 500, 200, 100, 50, 20, 10, 5, 2, 1};
    long long count = 0;
    for (long long v : notes) {
        count += a / v;          // as many of this note as fit
        a %= v;                  // what is still owed
    }
    cout << count << "\n";
}
