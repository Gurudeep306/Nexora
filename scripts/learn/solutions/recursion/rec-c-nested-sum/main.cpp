#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    getline(cin, s);
    long long depth = 0, total = 0;
    for (size_t i = 0; i < s.size();) {
        char c = s[i];
        if (c == '[') { depth++; i++; }                 // a call would start here
        else if (c == ']') { depth--; i++; }            // ...and return here
        else if (c == ',') i++;
        else if (c == '-' || isdigit((unsigned char)c)) {
            int sign = 1;
            if (c == '-') { sign = -1; i++; }
            long long v = 0;
            while (i < s.size() && isdigit((unsigned char)s[i])) v = v * 10 + (s[i++] - '0');
            total += sign * v * depth;
        } else i++;                                     // e.g. a stray '\r'
    }
    cout << total << "\n";
}
