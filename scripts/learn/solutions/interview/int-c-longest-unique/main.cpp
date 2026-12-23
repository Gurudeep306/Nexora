#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    cin >> s;
    vector<int> last(128, -1);              // last index of each character
    int left = 0, best = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        int c = s[right];
        if (last[c] >= left) left = last[c] + 1;   // repeat inside the window: jump past it
        last[c] = right;
        best = max(best, right - left + 1);
    }
    cout << best << '\n';
}
