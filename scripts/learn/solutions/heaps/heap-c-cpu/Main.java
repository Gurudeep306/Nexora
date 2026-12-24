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
        int n = nextInt();
        long[] s = new long[n], d = new long[n];
        for (int i = 0; i < n; i++) { s[i] = nextLong(); d[i] = nextLong(); }
        Integer[] order = new Integer[n];
        for (int i = 0; i < n; i++) order[i] = i;
        Arrays.sort(order, (x, y) -> Long.compare(s[x], s[y]));
        // ready tasks by (duration, index)
        PriorityQueue<Integer> ready = new PriorityQueue<>((x, y) -> d[x] != d[y] ? Long.compare(d[x], d[y]) : Integer.compare(x, y));
        long t = 0;
        int j = 0;
        StringBuilder sb = new StringBuilder();
        for (int done = 0; done < n; done++) {
            if (ready.isEmpty() && t < s[order[j]]) t = s[order[j]];   // idle until the next arrival
            while (j < n && s[order[j]] <= t) ready.add(order[j++]);
            int i = ready.poll();
            if (done > 0) sb.append(' ');
            sb.append(i);
            t += d[i];
        }
        System.out.println(sb);
    }
}
