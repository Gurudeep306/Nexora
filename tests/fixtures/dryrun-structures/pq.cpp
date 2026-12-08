#include <bits/stdc++.h>
using namespace std;
int main(){
  priority_queue<int> pq;
  pq.push(5);
  pq.push(9);
  pq.push(1);
  pq.push(7);
  int best = pq.top();
  pq.pop();
  cout << best << "\n";
}
