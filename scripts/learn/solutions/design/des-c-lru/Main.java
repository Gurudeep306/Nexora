import java.io.*;
import java.util.*;

public class Main {
    static class Node { long key, val; Node prev, next; }
    static Node head = new Node();          // sentinel: head.next is the least recent

    static void unlink(Node x) { x.prev.next = x.next; x.next.prev = x.prev; }
    static void pushBack(Node x) { x.prev = head.prev; x.next = head; head.prev.next = x; head.prev = x; }

    public static void main(String[] args) throws IOException {
        String[] t = new String(System.in.readAllBytes()).trim().split("\\s+");
        int cap = Integer.parseInt(t[0]), q = Integer.parseInt(t[1]), p = 2;
        head.prev = head.next = head;
        HashMap<Long, Node> where = new HashMap<>();
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            String op = t[p++];
            long k = Long.parseLong(t[p++]);
            Node x = where.get(k);
            if (op.equals("get")) {
                if (x == null) { sb.append("-1\n"); continue; }
                unlink(x); pushBack(x);                               // move to the back
                sb.append(x.val).append('\n');
            } else {
                long v = Long.parseLong(t[p++]);
                if (x != null) { x.val = v; unlink(x); pushBack(x); continue; }
                x = new Node(); x.key = k; x.val = v;
                pushBack(x);
                where.put(k, x);
                if (where.size() > cap) {                             // evict the front
                    Node old = head.next;
                    unlink(old);
                    where.remove(old.key);
                }
            }
        }
        System.out.print(sb.length() == 0 ? "NONE\n" : sb);
    }
}
