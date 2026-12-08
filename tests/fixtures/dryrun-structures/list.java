public class Main {
  static class Node { int val; Node next; Node(int v) { val = v; } }
  public static void main(String[] args) {
    Node head = new Node(1);
    head.next = new Node(2);
    head.next.next = new Node(3);
    Node prev = null, cur = head;
    while (cur != null) {
      Node nxt = cur.next;
      cur.next = prev;
      prev = cur;
      cur = nxt;
    }
    head = prev;
    System.out.println(head.val);
  }
}
