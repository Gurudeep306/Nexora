#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    cin >> s;
    long long open = 0, add = 0;        // open = height of the stack of '('
    for (char c : s) {
        if (c == '(') open++;
        else if (open > 0) open--;      // matched with the nearest open bracket
        else add++;                     // nothing to match: insert a '('
    }
    printf("%lld\n", open + add);
}
