#include <bits/stdc++.h>
using namespace std;
int main(){
  string s = "banana";
  map<char,int> freq;
  for (char c : s) freq[c]++;
  set<char> seen;
  for (char c : s) seen.insert(c);
  cout << freq['a'] << " " << seen.size() << "\n";
}
