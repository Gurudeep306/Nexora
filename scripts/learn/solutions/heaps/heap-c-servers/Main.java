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

    public static void main(String[] args) throws IOException {
        int n = nextInt(), m = nextInt();
        long[] w = new long[n], freeAt = new long[n];
        for (int i = 0; i < n; i++) w[i] = nextLong();
        Comparator<Integer> byWeight = (x, y) -> w[x] != w[y] ? Long.compare(w[x], w[y]) : Integer.compare(x, y);
        PriorityQueue<Integer> freeH = new PriorityQueue<>(byWeight);
        PriorityQueue<Integer> busy = new PriorityQueue<>((x, y) -> freeAt[x] != freeAt[y] ? Long.compare(freeAt[x], freeAt[y]) : byWeight.compare(x, y));
        for (int i = 0; i < n; i++) freeH.add(i);
        StringBuilder sb = new StringBuilder();
        for (int j = 0; j < m; j++) {
            long d = nextLong(), t = j;
            while (!busy.isEmpty() && freeAt[busy.peek()] <= t) freeH.add(busy.poll());
            if (freeH.isEmpty()) {                       // wait for the first server
                t = freeAt[busy.peek()];
                while (!busy.isEmpty() && freeAt[busy.peek()] <= t) freeH.add(busy.poll());
            }
            int i = freeH.poll();
            if (j > 0) sb.append(' ');
            sb.append(i);
            freeAt[i] = t + d;                           // set before it enters the busy heap
            busy.add(i);
        }
        System.out.println(sb);
    }
}
