#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> a;
    a.reserve(n);
    string sw;
    for (int t = 0; t < n; t++) {
        long long x;
        cin >> x;
        a.push_back(x);
        int i = a.size() - 1, s = 0;
        while (i > 0 && a[(i - 1) / 2] > a[i]) {       // sift up
            swap(a[i], a[(i - 1) / 2]);
            i = (i - 1) / 2;
            s++;
        }
        sw += (t ? " " : "") + to_string(s);
    }
    cout << sw << "\n";
    for (int i = 0; i < n; i++) cout << (i ? " " : "") << a[i];
    cout << "\n";
}
