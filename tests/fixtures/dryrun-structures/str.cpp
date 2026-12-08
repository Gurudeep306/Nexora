#include <bits/stdc++.h>
using namespace std;
int main(){
  string s = "level";
  int l = 0, r = s.size() - 1;
  bool ok = true;
  while (l < r) {
    if (s[l] != s[r]) { ok = false; break; }
    l++; r--;
  }
  cout << ok << "\n";
}
