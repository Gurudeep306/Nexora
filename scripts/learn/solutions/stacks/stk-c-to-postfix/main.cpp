#include <bits/stdc++.h>
using namespace std;

int prec(char c) { return c == '^' ? 3 : (c == '*' || c == '/') ? 2 : 1; }

int main() {
    string s, out;
    cin >> s;
    string ops;                                    // operator stack
    for (char c : s) {
        if (isalpha((unsigned char)c)) out += c;
        else if (c == '(') ops += c;
        else if (c == ')') {
            while (ops.back() != '(') { out += ops.back(); ops.pop_back(); }
            ops.pop_back();                        // drop the '('
        } else {
            // pop what must run first: stronger, or equally strong and c groups left to right
            while (!ops.empty() && ops.back() != '(' &&
                   (prec(ops.back()) > prec(c) || (prec(ops.back()) == prec(c) && c != '^'))) {
                out += ops.back();
                ops.pop_back();
            }
            ops += c;
        }
    }
    while (!ops.empty()) { out += ops.back(); ops.pop_back(); }
    puts(out.c_str());
}
