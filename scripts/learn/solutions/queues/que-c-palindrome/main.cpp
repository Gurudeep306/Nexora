#include <bits/stdc++.h>
using namespace std;

int main() {
    string line;
    getline(cin, line);
    deque<char> d;
    for (unsigned char c : line)
        if (isalnum(c)) d.push_back(tolower(c));
    while (d.size() > 1) {
        if (d.front() != d.back()) { puts("NO"); return 0; }   // mirror characters differ
        d.pop_front();
        d.pop_back();
    }
    puts("YES");
}
