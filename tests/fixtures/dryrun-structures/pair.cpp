#include <bits/stdc++.h>
using namespace std;
int main(){
  vector<pair<int,int>> v = {{3,1},{1,2},{2,0}};
  sort(v.begin(), v.end());
  pair<int,int> best = v[0];
  cout << best.first << "\n";
}
