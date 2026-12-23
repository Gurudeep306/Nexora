#include <bits/stdc++.h>
using namespace std;

int main() {
    int t;
    scanf("%d", &t);
    while (t--) {
        int x;
        scanf("%d", &x);
        cout << bitset<32>((unsigned)x) << "\n";   // same 32 bits, read as unsigned
    }
}
