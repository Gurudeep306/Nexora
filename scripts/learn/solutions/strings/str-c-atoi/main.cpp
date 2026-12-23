#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    getline(cin, s);
    size_t i = 0, n = s.size();
    while (i < n && s[i] == ' ') i++;
    long long sign = 1, value = 0;
    if (i < n && (s[i] == '+' || s[i] == '-')) { sign = s[i] == '-' ? -1 : 1; i++; }
    const long long CAP = 1LL << 31;
    while (i < n && isdigit((unsigned char) s[i])) {
        value = min(CAP, value * 10 + (s[i] - '0'));
        i++;
    }
    long long r = sign * value;
    r = max(-CAP, min(CAP - 1, r));
    cout << r << '\n';
}
