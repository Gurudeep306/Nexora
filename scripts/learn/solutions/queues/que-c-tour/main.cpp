#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<long long> gas(n), cost(n);
    for (auto &x : gas) scanf("%lld", &x);
    for (auto &x : cost) scanf("%lld", &x);
    long long total = 0, tank = 0;
    int start = 0;
    for (int i = 0; i < n; i++) {
        total += gas[i] - cost[i];
        tank += gas[i] - cost[i];
        if (tank < 0) { start = i + 1; tank = 0; }   // no pump from start to i can work
    }
    printf("%d\n", total < 0 ? -1 : start);
}
