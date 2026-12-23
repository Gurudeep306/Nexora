#include <bits/stdc++.h>
using namespace std;

int main() {
    string a, b;
    cin >> a >> b;
    size_t i = 0;
    while (i < a.size() && i < b.size() && a[i] == b[i]) i++;
    char r;
    if (i == a.size() && i == b.size()) r = '=';
    else if (i == a.size()) r = '<';
    else if (i == b.size()) r = '>';
    else r = a[i] < b[i] ? '<' : '>';
    cout << r << '\n';
}
