public class Main {
  static class Node { int val; Node left, right; Node(int v) { val = v; } }
  static Node insert(Node root, int v) {
    if (root == null) return new Node(v);
    if (v < root.val) root.left = insert(root.left, v);
    else root.right = insert(root.right, v);
    return root;
  }
  public static void main(String[] args) {
    Node root = null;
    int[] xs = {5, 3, 8, 1, 4};
    for (int x : xs) root = insert(root, x);
    System.out.println(root.left.val);
  }
}
