#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<string> w(n);
    for (auto& s : w) cin >> s;
    sort(w.begin(), w.end(), [](const string& x, const string& y) { return x + y > y + x; });
    string r;
    for (auto& s : w) r += s;
    if (r[0] == '0') r = "0";
    puts(r.c_str());
}
