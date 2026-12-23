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
        long target = nextLong(), fuel = nextLong();
        int n = nextInt();
        long[] pos = new long[n + 1], gas = new long[n + 1];
        for (int i = 0; i < n; i++) { pos[i] = nextLong(); gas[i] = nextLong(); }
        pos[n] = target;                                 // the target is the last stop to reach
        PriorityQueue<Long> passed = new PriorityQueue<>(Collections.reverseOrder());
        int stops = 0;
        for (int i = 0; i <= n; i++) {
            while (fuel < pos[i] && !passed.isEmpty()) { fuel += passed.poll(); stops++; }
            if (fuel < pos[i]) { System.out.println(-1); return; }
            passed.add(gas[i]);
        }
        System.out.println(stops);
    }
}
