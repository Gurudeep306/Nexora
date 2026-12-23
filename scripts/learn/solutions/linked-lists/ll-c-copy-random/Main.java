import java.io.*;
import java.util.*;

public class Main {
    static final class Node {
        long val;
        Node next, random;
        Node(long v) { val = v; }
    }

    // O(1) extra memory: weave copies in, set randoms, unweave.
    static Node copyRandomList(Node head) {
        for (Node u = head; u != null; u = u.next.next) {      // pass 1
            Node c = new Node(u.val);
            c.next = u.next;
            u.next = c;
        }
        for (Node u = head; u != null; u = u.next.next)        // pass 2: copy of X is X.next
            u.next.random = u.random != null ? u.random.next : null;
        Node dummy = new Node(0), tail = dummy;
        for (Node u = head; u != null; u = u.next) {           // pass 3: unweave
            Node c = u.next;
            u.next = c.next;
            tail.next = c;
            tail = c;
        }
        return dummy.next;
    }

    public static void main(String[] args) throws IOException {
        DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
        int n = (int) readLong(in);
        Node[] orig = new Node[n];
        for (int i = 0; i < n; i++) orig[i] = new Node(readLong(in));
        for (int i = 0; i + 1 < n; i++) orig[i].next = orig[i + 1];
        for (int i = 0; i < n; i++) { int r = (int) readLong(in); orig[i].random = r < 0 ? null : orig[r]; }

        Node copy = copyRandomList(orig[0]);
        Node[] cp = new Node[n];
        int k = 0;
        for (Node c = copy; c != null; c = c.next) cp[k++] = c;

        int q = (int) readLong(in);
        while (q-- > 0) { int i = (int) readLong(in); cp[i].val = readLong(in); }

        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) { if (i > 0) sb.append(' '); sb.append(orig[i].val); }
        sb.append('\n');
        for (int i = 0; i < n; i++) { if (i > 0) sb.append(' '); sb.append(cp[i].val); }
        sb.append('\n');
        for (int i = 0; i < n; i++) {
            if (i > 0) sb.append(' ');
            if (cp[i].random == null) sb.append("null"); else sb.append(cp[i].random.val);
        }
        sb.append('\n');
        System.out.print(sb);
    }

    private static long readLong(DataInputStream in) throws IOException {
        int c = in.read();
        while (c != '-' && (c < '0' || c > '9')) c = in.read();
        boolean neg = c == '-';
        if (neg) c = in.read();
        long r = 0;
        while (c >= '0' && c <= '9') { r = r * 10 + (c - '0'); c = in.read(); }
        return neg ? -r : r;
    }
}
