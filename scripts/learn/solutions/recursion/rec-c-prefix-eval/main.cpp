#include <bits/stdc++.h>
using namespace std;
const long long MOD = 1000000007LL;

int main() {
    string line, tok;
    getline(cin, line);
    vector<string> t;
    stringstream ss(line);
    while (ss >> tok) t.push_back(tok);
    vector<long long> st;
    for (int i = (int)t.size() - 1; i >= 0; i--) {          // right to left
        const string &x = t[i];
        if (x == "+" || x == "-" || x == "*") {
            long long a = st.back(); st.pop_back();          // first operand
            long long b = st.back(); st.pop_back();          // second operand
            long long r = x == "+" ? (a + b) % MOD : x == "-" ? ((a - b) % MOD + MOD) % MOD : a * b % MOD;
            st.push_back(r);
        } else st.push_back(stoll(x) % MOD);
    }
    cout << st.back() << "\n";
}
