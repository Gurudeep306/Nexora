#include <bits/stdc++.h>
using namespace std;

long long largest(const vector<int>& a) {            // largest rectangle in a histogram
    int n = a.size();
    vector<int> st;
    long long best = 0;
    for (int i = 0; i <= n; i++) {
        int h = i == n ? 0 : a[i];
        while (!st.empty() && a[st.back()] >= h) {
            long long height = a[st.back()];
            st.pop_back();
            long long width = st.empty() ? i : i - st.back() - 1;
            best = max(best, height * width);
        }
        st.push_back(i);
    }
    return best;
}

int main() {
    int r, c;
    cin >> r >> c;
    vector<int> h(c, 0);
    long long best = 0;
    string row;
    for (int i = 0; i < r; i++) {
        cin >> row;
        for (int j = 0; j < c; j++) h[j] = row[j] == '1' ? h[j] + 1 : 0;   // ones standing above row i
        best = max(best, largest(h));
    }
    printf("%lld\n", best);
}
