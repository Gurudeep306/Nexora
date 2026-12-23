#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    long long target;
    scanf("%d %lld", &n, &target);
    vector<pair<long long, long long>> car(n);          // (position, speed)
    for (auto& c : car) scanf("%lld", &c.first);
    for (auto& c : car) scanf("%lld", &c.second);
    sort(car.rbegin(), car.rend());                     // nearest the target first
    vector<pair<long long, long long>> st;              // fleet times as fractions dist / speed
    for (auto [p, s] : car) {
        long long d = target - p;
        // a new fleet only if this car needs MORE time than the fleet in front: d/s > D/S
        if (st.empty() || d * st.back().second > st.back().first * s) st.push_back({d, s});
    }
    printf("%zu\n", st.size());
}
