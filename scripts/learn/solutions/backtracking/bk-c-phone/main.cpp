#include <bits/stdc++.h>
using namespace std;

const string KEYS[10] = {"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"};
string d, path, out;
int cnt = 0;

void go(size_t i) {
    if (i == d.size()) { out += path; out += '\n'; cnt++; return; }
    for (char ch : KEYS[d[i] - '0']) { path[i] = ch; go(i + 1); }   // one letter per digit
}

int main() {
    cin >> d;
    path.assign(d.size(), ' ');
    go(0);
    cout << cnt << "\n" << out;
}
