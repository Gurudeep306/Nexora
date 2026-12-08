#include <bits/stdc++.h>
using namespace std;
vector<int> parent;
int find(int x) { return parent[x] == x ? x : parent[x] = find(parent[x]); }
void unite(int a, int b) { a = find(a); b = find(b); if (a != b) parent[b] = a; }
int main(){
  parent.resize(5);
  iota(parent.begin(), parent.end(), 0);
  unite(0, 1);
  unite(1, 2);
  unite(3, 4);
  cout << find(2) << " " << find(4) << "\n";
}
