#include <bits/stdc++.h>
using namespace std;

long long parse(const string& s) {
    size_t i = 0;
    while (i < s.size() && s[i] == ' ') i++;                 // 1. spaces
    int sign = 1;
    if (i < s.size() && (s[i] == '+' || s[i] == '-')) sign = s[i++] == '-' ? -1 : 1;   // 2. one sign
    long long v = 0;
    while (i < s.size() && isdigit((unsigned char)s[i])) {   // 3. digits, capped at 2^31
        v = min(v * 10 + (s[i++] - '0'), 2147483648LL);
    }
    return max(-2147483648LL, min(2147483647LL, sign * v));  // 4. clamp
}

int main() {
    string line;
    getline(cin, line);
    int q = stoi(line);
    string out;
    for (int k = 0; k < q; k++) {
        if (!getline(cin, line)) line = "";
        if (!line.empty() && line.back() == '\r') line.pop_back();
        out += to_string(parse(line)) + "\n";
    }
    cout << out;
}
