#include <bits/stdc++.h>
using namespace std;
struct Node { map<char, Node*> next; bool end = false; };
int main(){
  Node* root = new Node();
  for (string w : {"cat", "car", "do"}) {
    Node* cur = root;
    for (char ch : w) {
      if (!cur->next.count(ch)) cur->next[ch] = new Node();
      cur = cur->next[ch];
    }
    cur->end = true;
  }
  cout << root->next.size() << "\n";
}
