#include <bits/stdc++.h>
using namespace std;

vector<long long> nums;
string ops;

int prec(char c) { return (c == '*' || c == '/') ? 2 : 1; }

void reduce() {                                   // apply the top operator
    long long b = nums.back(); nums.pop_back();
    long long a = nums.back(); nums.pop_back();
    char op = ops.back(); ops.pop_back();
    nums.push_back(op == '+' ? a + b : op == '-' ? a - b : op == '*' ? a * b : a / b);
}

int main() {
    string s;
    getline(cin, s);
    for (size_t i = 0; i < s.size(); i++) {
        char c = s[i];
        if (c == ' ') continue;
        if (isdigit((unsigned char)c)) {
            long long v = 0;
            while (i < s.size() && isdigit((unsigned char)s[i])) v = v * 10 + (s[i++] - '0');
            i--;
            nums.push_back(v);
        } else if (c == '(') ops += c;
        else if (c == ')') {
            while (ops.back() != '(') reduce();
            ops.pop_back();
        } else {
            while (!ops.empty() && ops.back() != '(' && prec(ops.back()) >= prec(c)) reduce();
            ops += c;
        }
    }
    while (!ops.empty()) reduce();
    printf("%lld\n", nums[0]);
}
