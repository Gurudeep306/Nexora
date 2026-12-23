#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    cin >> s;
    auto vowel = [](char c) { return strchr("aeiouAEIOU", c) != nullptr && c != 0; };
    int lo = 0, hi = (int)s.size() - 1;
    while (lo < hi) {
        if (!vowel(s[lo])) lo++;                     // consonants stay where they are
        else if (!vowel(s[hi])) hi--;
        else swap(s[lo++], s[hi--]);
    }
    cout << s << '\n';
}
