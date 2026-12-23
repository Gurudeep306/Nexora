#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    getline(cin, s);
    int words = 0;
    bool inWord = false;
    for (char c : s) {
        if (c == ' ' || c == '\r') inWord = false;
        else if (!inWord) { words++; inWord = true; }
    }
    cout << words << '\n';
}
