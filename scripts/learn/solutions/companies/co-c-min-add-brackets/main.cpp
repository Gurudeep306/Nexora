#include <bits/stdc++.h>
using namespace std;

int main() {
    string s; cin >> s;
    long long open = 0, add = 0;
    for (char ch : s) {
        if (ch == '(') open++;
        else if (open > 0) open--;     // closes the nearest open bracket
        else add++;                    // nothing to close: insert a '(' for it
    }
    cout << add + open << "\n";        // each still-open bracket needs a ')'
}
