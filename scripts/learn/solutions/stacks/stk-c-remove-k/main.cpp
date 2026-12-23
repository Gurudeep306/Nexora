#include <bits/stdc++.h>
using namespace std;

int main() {
    string num;
    int k;
    cin >> num >> k;
    string st;                                  // kept digits, never decreasing at the end
    for (char d : num) {
        while (k > 0 && !st.empty() && st.back() > d) { st.pop_back(); k--; }   // drop a bigger digit
        st.push_back(d);
    }
    st.resize(st.size() - k);                   // leftover deletions come off the end
    size_t i = st.find_first_not_of('0');
    puts(i == string::npos ? "0" : st.c_str() + i);
}
