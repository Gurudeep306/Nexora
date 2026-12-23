#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<int> S(n), E(n), order(n), room(n);
    for (int i = 0; i < n; i++) scanf("%d %d", &S[i], &E[i]);
    iota(order.begin(), order.end(), 0);
    sort(order.begin(), order.end(), [&](int a, int b) { return S[a] != S[b] ? S[a] < S[b] : a < b; });
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> busy;   // (end, room)
    priority_queue<int, vector<int>, greater<int>> freeRooms;
    int count = 0;
    for (int i : order) {
        while (!busy.empty() && busy.top().first <= S[i]) { freeRooms.push(busy.top().second); busy.pop(); }
        int r;
        if (!freeRooms.empty()) { r = freeRooms.top(); freeRooms.pop(); }
        else r = ++count;
        room[i] = r;
        busy.push({E[i], r});
    }
    string out = to_string(count) + "\n";
    for (int i = 0; i < n; i++) { out += to_string(room[i]); out += i + 1 < n ? ' ' : '\n'; }
    fputs(out.c_str(), stdout);
}
