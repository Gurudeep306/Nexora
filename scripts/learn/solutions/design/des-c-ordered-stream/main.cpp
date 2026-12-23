#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    cin >> n >> k;
    vector<string> vals(n + 2);
    int ptr = 1;
    string out;
    while (k--) {
        int id; string v;
        cin >> id >> v;
        vals[id] = v;
        string chunk;
        while (ptr <= n && !vals[ptr].empty()) {      // release the run that is ready
            if (!chunk.empty()) chunk += ' ';
            chunk += vals[ptr++];
        }
        out += (chunk.empty() ? "-" : chunk) + "\n";
    }
    cout << out;
}
