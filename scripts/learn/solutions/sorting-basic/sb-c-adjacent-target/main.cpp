#include <bits/stdc++.h>
using namespace std;

int main() {
    string a, b;
    cin >> a >> b;
    int n = a.size();
    vector<vector<int>> pos(26);
    for (int i = 0; i < n; i++) pos[b[i] - 'a'].push_back(i);
    vector<int> used(26, 0), p(n);
    for (int i = 0; i < n; i++) p[i] = pos[a[i] - 'a'][used[a[i] - 'a']++];   // k-th copy goes to k-th copy
    long long inv = 0;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (p[i] > p[j]) inv++;
    cout << inv << '\n';
}
