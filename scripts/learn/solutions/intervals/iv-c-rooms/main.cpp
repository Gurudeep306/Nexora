#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<pair<int, int>> v(n);
    for (auto& [s, e] : v) scanf("%d %d", &s, &e);
    sort(v.begin(), v.end());
    priority_queue<int, vector<int>, greater<int>> ends;
    for (auto& [s, e] : v) {
        if (!ends.empty() && ends.top() <= s) ends.pop();
        ends.push(e);
    }
    printf("%d\n", (int)ends.size());
}
