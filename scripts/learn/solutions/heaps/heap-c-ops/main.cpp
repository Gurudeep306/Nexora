#include <bits/stdc++.h>
using namespace std;

struct MinHeap {
    vector<long long> a;
    void push(long long x) {
        a.push_back(x);
        size_t i = a.size() - 1;
        while (i > 0 && a[(i - 1) / 2] > a[i]) {
            swap(a[i], a[(i - 1) / 2]);
            i = (i - 1) / 2;
        }
    }
    long long pop() {
        long long top = a[0];
        a[0] = a.back();
        a.pop_back();
        size_t i = 0, n = a.size();
        while (true) {
            size_t c = 2 * i + 1;
            if (c >= n) break;
            if (c + 1 < n && a[c + 1] < a[c]) c++;   // the smaller child
            if (a[i] <= a[c]) break;
            swap(a[i], a[c]);
            i = c;
        }
        return top;
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q;
    cin >> q;
    MinHeap h;
    string op, out;
    while (q--) {
        cin >> op;
        if (op == "push") {
            long long x;
            cin >> x;
            h.push(x);
        } else if (op == "pop") out += h.a.empty() ? "EMPTY\n" : to_string(h.pop()) + "\n";
        else if (op == "top") out += h.a.empty() ? "EMPTY\n" : to_string(h.a[0]) + "\n";
        else out += to_string(h.a.size()) + "\n";
    }
    cout << out;
}
