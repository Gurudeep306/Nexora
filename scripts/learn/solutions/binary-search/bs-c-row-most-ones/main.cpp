#include <bits/stdc++.h>
using namespace std;

int main() {
    int r, c;
    scanf("%d %d", &r, &c);
    vector<char> M((size_t)r * c);
    for (size_t i = 0; i < M.size(); i++) { int x; scanf("%d", &x); M[i] = (char)x; }
    int j = c, best = 0, row = -1;
    for (int i = 0; i < r; i++)
        while (j > 0 && M[(size_t)i * c + j - 1] == 1) { j--; best = c - j; row = i; }
    printf("%d %d\n", row, best);
}
