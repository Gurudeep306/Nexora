#include <bits/stdc++.h>
using namespace std;

vector<int> shape(const string& w) {
    int first[26];
    fill(first, first + 26, -1);
    int seen = 0;
    vector<int> out;
    for (char c : w) {
        if (first[c - 'a'] < 0) first[c - 'a'] = seen++;
        out.push_back(first[c - 'a']);
    }
    return out;
}

int main() {
    string a, b;
    cin >> a >> b;
    cout << (shape(a) == shape(b) ? "YES" : "NO") << '\n';   // different lengths give different shapes
}
