#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<int> pushed(n), popped(n);
    for (auto& x : pushed) scanf("%d", &x);
    for (auto& x : popped) scanf("%d", &x);
    vector<int> st;
    int j = 0;                          // next value that must come off
    for (int x : pushed) {
        st.push_back(x);
        while (!st.empty() && st.back() == popped[j]) {   // pop as soon as it is wanted
            st.pop_back();
            j++;
        }
    }
    puts(j == n ? "YES" : "NO");
}
