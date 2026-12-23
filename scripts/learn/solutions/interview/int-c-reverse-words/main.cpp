#include <bits/stdc++.h>
using namespace std;

int main() {
    string line, w;
    getline(cin, line);
    istringstream in(line);         // >> skips any number of spaces
    vector<string> words;
    while (in >> w) words.push_back(w);
    reverse(words.begin(), words.end());
    for (size_t i = 0; i < words.size(); i++) cout << words[i] << (i + 1 < words.size() ? " " : "\n");
}
