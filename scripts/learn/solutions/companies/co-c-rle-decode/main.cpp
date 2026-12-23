#include <bits/stdc++.h>
using namespace std;

int main() {
    string t; cin >> t;
    string out;
    for (size_t i = 0; i < t.size(); ) {
        char ch = t[i++];
        long long k = 0;
        while (i < t.size() && isdigit((unsigned char)t[i])) k = k * 10 + (t[i++] - '0');   // all the digits
        out.append(k, ch);
    }
    cout << out << "\n";
}
