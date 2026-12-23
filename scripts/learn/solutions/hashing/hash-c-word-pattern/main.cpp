#include <bits/stdc++.h>
using namespace std;

int main() {
    string p, line;
    getline(cin, p);
    getline(cin, line);
    while (!p.empty() && isspace((unsigned char)p.back())) p.pop_back();
    istringstream ss(line);
    vector<string> w;
    for (string x; ss >> x;) w.push_back(x);
    bool ok = p.size() == w.size();
    unordered_map<char, string> pw;
    unordered_map<string, char> wp;
    for (size_t i = 0; ok && i < p.size(); i++) {
        auto a = pw.find(p[i]);
        auto b = wp.find(w[i]);
        if (a == pw.end() && b == wp.end()) { pw[p[i]] = w[i]; wp[w[i]] = p[i]; }
        else if (a == pw.end() || b == wp.end() || a->second != w[i] || b->second != p[i]) ok = false;
    }
    cout << (ok ? "YES" : "NO") << '\n';
}
