#include <bits/stdc++.h>
using namespace std;

struct Item { bool isList; long long val; int list; };
vector<vector<Item>> lists;                       // lists[id] = the items of one list

int main() {
    string s; getline(cin, s);
    // parse with a stack of open lists
    vector<int> open;
    string num;
    for (char ch : s) {
        if (ch == '[') {
            int id = lists.size();
            lists.push_back({});
            if (!open.empty()) lists[open.back()].push_back({true, 0, id});
            open.push_back(id);
        } else if (ch == ',' || ch == ']') {
            if (!num.empty()) { lists[open.back()].push_back({false, stoll(num), 0}); num.clear(); }
            if (ch == ']') open.pop_back();
        } else if (ch != ' ') num += ch;
    }
    // the iterator: a stack of (list, index)
    vector<pair<int, int>> st = {{0, 0}};
    auto hasNext = [&]() {
        while (!st.empty()) {
            auto &[l, i] = st.back();
            if (i == (int)lists[l].size()) { st.pop_back(); continue; }
            if (!lists[l][i].isList) return true;
            int child = lists[l][i].list;
            i++;
            st.push_back({child, 0});                 // go down into the sub-list
        }
        return false;
    };
    string out;
    while (hasNext()) {
        auto &[l, i] = st.back();
        if (!out.empty()) out += ' ';
        out += to_string(lists[l][i++].val);
    }
    cout << (out.empty() ? "EMPTY" : out) << "\n";
}
