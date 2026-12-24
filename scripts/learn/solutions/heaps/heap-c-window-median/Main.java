import java.io.*;
import java.util.*;

public class Main {
    static final DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));

    static String next() throws IOException {
        int b = in.read();
        while (b != -1 && b <= ' ') b = in.read();
        if (b == -1) return null;
        StringBuilder sb = new StringBuilder();
        while (b > ' ') { sb.append((char) b); b = in.read(); }
        return sb.toString();
    }

    static long nextLong() throws IOException { return Long.parseLong(next()); }

    static int nextInt() throws IOException { return Integer.parseInt(next()); }

    static PriorityQueue<Long> lo = new PriorityQueue<>(Collections.reverseOrder());   // the smaller half
    static PriorityQueue<Long> hi = new PriorityQueue<>();                             // the larger half
    static HashMap<Long, Integer> dead = new HashMap<>();                              // deletions not yet carried out
    static int nlo = 0, nhi = 0;                                                       // live sizes

    static void prune(PriorityQueue<Long> h) {
        while (!h.isEmpty() && dead.getOrDefault(h.peek(), 0) > 0) dead.merge(h.poll(), -1, Integer::sum);
    }

    static void add(long x) {
        if (lo.isEmpty() || x <= lo.peek()) { lo.add(x); nlo++; } else { hi.add(x); nhi++; }
    }

    static void removeVal(long x) {
        dead.merge(x, 1, Integer::sum);
        if (!lo.isEmpty() && x <= lo.peek()) { nlo--; if (x == lo.peek()) prune(lo); }
        else { nhi--; if (!hi.isEmpty() && x == hi.peek()) prune(hi); }
    }

    static void balance() {
        while (nlo > nhi + 1) { hi.add(lo.poll()); nlo--; nhi++; prune(lo); }
        while (nlo < nhi) { lo.add(hi.poll()); nhi--; nlo++; prune(hi); }
    }

    public static void main(String[] args) throws IOException {
        int n = nextInt(), k = nextInt();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = nextLong();
        for (int i = 0; i < k; i++) { add(a[i]); balance(); }
        StringBuilder sb = new StringBuilder().append(lo.peek());
        for (int i = k; i < n; i++) {
            add(a[i]);
            removeVal(a[i - k]);
            balance();
            sb.append(' ').append(lo.peek());
        }
        System.out.println(sb);
    }
}
