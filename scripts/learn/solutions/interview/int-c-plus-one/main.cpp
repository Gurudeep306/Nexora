#include <bits/stdc++.h>
using namespace std;

int main() {
    string d;
    cin >> d;
    int i = (int)d.size() - 1;
    while (i >= 0 && d[i] == '9') d[i--] = '0';   // 9 + 1 = 0, carry left
    if (i < 0) d.insert(d.begin(), '1');            // all nines: one more digit
    else d[i]++;
    cout << d << '\n';
}
