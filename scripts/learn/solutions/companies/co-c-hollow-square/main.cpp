#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; cin >> n;
    for (int i = 0; i < n; i++) {
        string row;
        for (int j = 0; j < n; j++)
            row += (i == 0 || i == n - 1 || j == 0 || j == n - 1) ? '*' : ' ';   // on the border?
        cout << row << "\n";
    }
}
