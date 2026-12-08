#include <bits/stdc++.h>
using namespace std;
struct Node { int val; Node* next; Node(int v): val(v), next(nullptr) {} };
int main(){
  Node* head = new Node(1);
  head->next = new Node(2);
  head->next->next = new Node(3);
  Node* prev = nullptr;
  Node* cur = head;
  while (cur) {
    Node* nxt = cur->next;
    cur->next = prev;
    prev = cur;
    cur = nxt;
  }
  head = prev;
  cout << head->val << "\n";
}
