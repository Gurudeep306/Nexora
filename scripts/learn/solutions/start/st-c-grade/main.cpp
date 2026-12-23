#include <bits/stdc++.h>
using namespace std;

int main() {
    int m;
    cin >> m;
    char g;
    if (m >= 90) g = 'A';
    else if (m >= 75) g = 'B';
    else if (m >= 60) g = 'C';
    else if (m >= 40) g = 'D';
    else g = 'F';
    cout << g << "\n";
    return 0;
}
