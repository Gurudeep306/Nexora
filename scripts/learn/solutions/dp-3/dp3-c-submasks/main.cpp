#include <bits/stdc++.h>
using namespace std;

int main() {
    int mask;
    scanf("%d", &mask);
    vector<int> out;
    for (int sub = mask;; sub = (sub - 1) & mask) {
        out.push_back(sub);
        if (sub == 0) break;
    }
    string s = to_string(out.size()) + "\n";
    for (size_t i = 0; i < out.size(); i++) s += (i ? " " : "") + to_string(out[i]);
    puts(s.c_str());
}
