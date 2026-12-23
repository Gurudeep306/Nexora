#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    queue<string> q;
    q.push("1");
    string out;
    for (int i = 0; i < n; i++) {
        string x = q.front();
        q.pop();
        out += x;
        out += i + 1 == n ? '\n' : ' ';
        q.push(x + "0");                 // its two children wait at the back
        q.push(x + "1");
    }
    fputs(out.c_str(), stdout);
}
