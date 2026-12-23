#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<pair<int, int>> v(n);
    for (auto& [s, e] : v) { scanf("%d %d", &s, &e); e = -e; }   // sort by start, then longest first
    sort(v.begin(), v.end());
    int far = -1, kept = 0;
    for (auto& [s, ne] : v) {
        int e = -ne;
        if (e > far) { kept++; far = e; }
    }
    printf("%d\n", kept);
}
