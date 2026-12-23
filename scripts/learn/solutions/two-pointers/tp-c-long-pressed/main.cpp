#include <bits/stdc++.h>
using namespace std;

int main() {
    string name, typed;
    cin >> name >> typed;
    size_t i = 0;
    bool ok = true;
    for (size_t j = 0; j < typed.size(); j++) {
        if (i < name.size() && name[i] == typed[j]) i++;          // the next letter of the name
        else if (j > 0 && typed[j] == typed[j - 1]) continue;      // a long press
        else { ok = false; break; }
    }
    cout << (ok && i == name.size() ? "YES" : "NO") << '\n';
}
