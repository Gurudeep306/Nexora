#include <stdio.h>
#include <stdlib.h>
struct Node { int val; struct Node* next; };
struct Node* make(int v) { struct Node* n = malloc(sizeof(struct Node)); n->val = v; n->next = NULL; return n; }
int main() {
  struct Node* head = make(1);
  head->next = make(2);
  head->next->next = make(3);
  struct Node* prev = NULL;
  struct Node* cur = head;
  while (cur) {
    struct Node* nxt = cur->next;
    cur->next = prev;
    prev = cur;
    cur = nxt;
  }
  head = prev;
  printf("%d\n", head->val);
  return 0;
}
