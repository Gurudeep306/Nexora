#include <bits/stdc++.h>
using namespace std;

int main() {
    long long n, k;
    cin >> n >> k;
    vector<int> kids(n);
    iota(kids.begin(), kids.end(), 1);
    long long p = 0;                              // index of the front of the queue
    vector<int> order;
    while (kids.size() > 1) {
        p = (p + k - 1) % (long long)kids.size(); // k-1 passes move the front k-1 places
        order.push_back(kids[p]);
        kids.erase(kids.begin() + p);             // the next child is now at p
        if (p == (long long)kids.size()) p = 0;
    }
    for (size_t i = 0; i < order.size(); i++) printf("%d%c", order[i], i + 1 == order.size() ? '\n' : ' ');
    printf("%d\n", kids[0]);
}
