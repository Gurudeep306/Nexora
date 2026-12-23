#include <bits/stdc++.h>
using namespace std;

int main() {
    string num; int k; cin >> num >> k;
    string st;
    for (char d : num) {
        while (k && !st.empty() && st.back() > d) { st.pop_back(); k--; }   // a bigger digit before a smaller one
        st.push_back(d);
    }
    st.resize(st.size() - k);                   // leftover removals from the end
    size_t i = st.find_first_not_of('0');
    cout << (i == string::npos ? "0" : st.substr(i)) << "\n";
}
