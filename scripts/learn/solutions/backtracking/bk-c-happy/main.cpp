#include <bits/stdc++.h>
using namespace std;

int n, k, seen = 0;
string path, answer;

bool go(int len) {
    if (len == n) return ++seen == k ? (answer = path, true) : false;
    for (char ch : {'a', 'b', 'c'}) {
        if (len > 0 && path[len - 1] == ch) continue;   // neighbours must differ
        path[len] = ch;
        if (go(len + 1)) return true;                   // stop at the k-th
    }
    return false;
}

int main() {
    cin >> n >> k;
    path.assign(n, 'a');
    cout << (go(0) ? answer : "-1") << "\n";
}
