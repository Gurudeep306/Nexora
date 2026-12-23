#include <bits/stdc++.h>
using namespace std;

int main() {
    string line; getline(cin, line);
    stringstream ss(line);
    string w, out;
    while (ss >> w) {
        reverse(w.begin(), w.end());              // each word on its own
        if (!out.empty()) out += ' ';
        out += w;
    }
    cout << out << "\n";
}
