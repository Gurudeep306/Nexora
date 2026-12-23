import java.io.*;
import java.util.*;

public class Main {
    static final int B = 100003;                        // a prime number of buckets
    static class Node { long key, val; Node next; Node(long k, long v, Node n) { key = k; val = v; next = n; } }
    static Node[] bucket = new Node[B];

    public static void main(String[] args) throws IOException {
        String[] t = new String(System.in.readAllBytes()).trim().split("\\s+");
        int q = Integer.parseInt(t[0]), p = 1;
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            String op = t[p++];
            long k = Long.parseLong(t[p++]);
            int h = (int) (k % B);
            if (op.equals("put")) {
                long v = Long.parseLong(t[p++]);
                Node x = bucket[h];
                while (x != null && x.key != k) x = x.next;
                if (x != null) x.val = v; else bucket[h] = new Node(k, v, bucket[h]);   // chain at the head
            } else if (op.equals("get")) {
                Node x = bucket[h];
                while (x != null && x.key != k) x = x.next;
                sb.append(x != null ? x.val : -1).append('\n');
            } else {
                Node dummy = new Node(0, 0, bucket[h]), x = dummy;
                while (x.next != null && x.next.key != k) x = x.next;
                if (x.next != null) x.next = x.next.next;       // unlink it
                bucket[h] = dummy.next;
            }
        }
        System.out.print(sb.length() == 0 ? "NONE\n" : sb);
    }
}
