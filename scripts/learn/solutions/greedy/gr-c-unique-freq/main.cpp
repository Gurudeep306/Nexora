#include <bits/stdc++.h>
using namespace std;

int main() {
    string s; cin >> s;
    int cnt[26] = {0};
    for (char c : s) cnt[c - 'a']++;
    vector<int> f;
    for (int x : cnt) if (x) f.push_back(x);
    sort(f.rbegin(), f.rend());                 // largest counts first
    set<int> used;
    long long dels = 0;
    for (int x : f) {
        while (x > 0 && used.count(x)) { x--; dels++; }   // slide down to a free count
        if (x > 0) used.insert(x);
    }
    cout << dels << "\n";
}
