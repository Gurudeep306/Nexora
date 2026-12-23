#include <bits/stdc++.h>
using namespace std;

int val(char c) {
    switch (c) {
        case 'I': return 1; case 'V': return 5; case 'X': return 10; case 'L': return 50;
        case 'C': return 100; case 'D': return 500; default: return 1000;
    }
}

int main() {
    string s;
    cin >> s;
    int total = 0;
    for (size_t i = 0; i < s.size(); i++) {
        if (i + 1 < s.size() && val(s[i]) < val(s[i + 1])) total -= val(s[i]);
        else total += val(s[i]);
    }
    cout << total << '\n';
}
