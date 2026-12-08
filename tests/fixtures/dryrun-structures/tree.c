#include <stdio.h>
#include <stdlib.h>
struct Node { int val; struct Node *left, *right; };
struct Node* insert(struct Node* root, int v) {
  if (!root) { struct Node* n = calloc(1, sizeof(struct Node)); n->val = v; return n; }
  if (v < root->val) root->left = insert(root->left, v);
  else root->right = insert(root->right, v);
  return root;
}
int main() {
  struct Node* root = NULL;
  int xs[] = {5, 3, 8, 1, 4};
  for (int i = 0; i < 5; i++) root = insert(root, xs[i]);
  printf("%d\n", root->left->val);
  return 0;
}
