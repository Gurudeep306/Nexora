#include <bits/stdc++.h>
using namespace std;
int main(){
  stack<int> st;
  st.push(3);
  st.push(7);
  st.push(9);
  int top = st.top();
  st.pop();
  cout << top << " " << st.size() << "\n";
}
