#include <bits/stdc++.h>
using namespace std;

int main() {
    int q;
    scanf("%d", &q);
    queue<long long> qu;
    string out;
    char op[6];
    while (q--) {
        scanf("%5s", op);
        if (op[1] == 'u') {                          // push x
            long long x;
            scanf("%lld", &x);
            qu.push(x);
            for (size_t r = 1; r < qu.size(); r++) {   // rotate the older values behind x
                qu.push(qu.front());
                qu.pop();
            }
        } else if (op[0] == 's') {
            out += to_string(qu.size()) + "\n";
        } else if (qu.empty()) {
            out += "EMPTY\n";
        } else {
            out += to_string(qu.front()) + "\n";
            if (op[0] == 'p') qu.pop();
        }
    }
    fputs(out.c_str(), stdout);
}
