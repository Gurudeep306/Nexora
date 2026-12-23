#include <bits/stdc++.h>
using namespace std;

int main() {
    string w;
    cin >> w;
    long long n = w.size(), W = 2 * n + 1;
    // pack the key (a-b, b-c) into one number, with the position beside it for sorting
    vector<pair<long long, int>> v;
    v.reserve(n + 1);
    v.push_back({n * W + n, -1});
    int a = 0, b = 0, c = 0;
    for (int j = 0; j < (int)n; j++) {
        a += w[j] == 'a'; b += w[j] == 'b'; c += w[j] == 'c';
        v.push_back({(a - b + n) * W + (b - c + n), j});
    }
    sort(v.begin(), v.end());
    int best = 0;
    for (size_t i = 0, j; i < v.size(); i = j) {
        for (j = i; j < v.size() && v[j].first == v[i].first; j++) {}
        best = max(best, v[j - 1].second - v[i].second);   // latest minus earliest of one key
    }
    cout << best << '\n';
}
