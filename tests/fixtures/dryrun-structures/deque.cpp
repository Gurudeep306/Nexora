#include <bits/stdc++.h>
using namespace std;
int main(){
  deque<int> d;
  d.push_back(2);
  d.push_front(1);
  d.push_back(3);
  d.pop_front();
  cout << d.front() << "\n";
}
