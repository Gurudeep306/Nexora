#include <bits/stdc++.h>
using namespace std;

int main() {
    int q;
    scanf("%d", &q);
    stack<long long> in, out;
    auto pour = [&]() {                         // only when out is empty
        if (out.empty())
            while (!in.empty()) { out.push(in.top()); in.pop(); }
    };
    string res;
    char op[10];
    while (q--) {
        scanf("%9s", op);
        if (op[0] == 'e') {
            long long x;
            scanf("%lld", &x);
            in.push(x);
        } else if (op[0] == 's') {
            res += to_string(in.size() + out.size()) + "\n";
        } else {
            pour();
            if (out.empty()) { res += "EMPTY\n"; continue; }
            res += to_string(out.top()) + "\n";
            if (op[0] == 'd') out.pop();
        }
    }
    fputs(res.c_str(), stdout);
}
