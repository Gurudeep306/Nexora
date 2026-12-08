#include <bits/stdc++.h>
using namespace std;
int main(){
  queue<int> q;
  q.push(4);
  q.push(5);
  q.push(6);
  int f = q.front();
  q.pop();
  cout << f << " " << q.size() << "\n";
}
