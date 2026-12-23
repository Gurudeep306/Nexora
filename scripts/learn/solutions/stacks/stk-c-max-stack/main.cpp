#include <bits/stdc++.h>
using namespace std;

int main() {
    int q;
    scanf("%d", &q);
    vector<pair<long long, int>> st;                    // (value, id) in push order
    priority_queue<pair<long long, int>> heap;          // largest value, then largest id
    vector<char> dead(q + 1, 0);
    int id = 0, size = 0;
    string out;
    char op[10];
    while (q--) {
        scanf("%9s", op);
        string o = op;
        if (o == "push") {
            long long x;
            scanf("%lld", &x);
            st.push_back({x, id});
            heap.push({x, id});
            id++; size++;
            continue;
        }
        if (size == 0) { out += "EMPTY\n"; continue; }
        while (dead[st.back().second]) st.pop_back();          // lazy deletion: skip dead ids
        while (dead[heap.top().second]) heap.pop();
        if (o == "top") out += to_string(st.back().first) + "\n";
        else if (o == "peekMax") out += to_string(heap.top().first) + "\n";
        else if (o == "pop") {
            out += to_string(st.back().first) + "\n";
            dead[st.back().second] = 1; st.pop_back(); size--;
        } else {
            out += to_string(heap.top().first) + "\n";
            dead[heap.top().second] = 1; heap.pop(); size--;
        }
    }
    fputs(out.c_str(), stdout);
}
