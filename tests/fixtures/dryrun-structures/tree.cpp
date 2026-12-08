#include <bits/stdc++.h>
using namespace std;
struct Node { int val; Node* left; Node* right; Node(int v): val(v), left(nullptr), right(nullptr) {} };
Node* insert(Node* root, int v) {
  if (!root) return new Node(v);
  if (v < root->val) root->left = insert(root->left, v);
  else root->right = insert(root->right, v);
  return root;
}
int main(){
  Node* root = nullptr;
  int xs[] = {5, 3, 8, 1, 4};
  for (int x : xs) root = insert(root, x);
  cout << root->left->val << "\n";
}
