import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
        int n = (int) next(in), q = (int) next(in);
        ArrayDeque<int[]> ready = new ArrayDeque<>();    // {process, time left}
        for (int i = 0; i < n; i++) ready.addLast(new int[]{i, (int) next(in)});
        long[] finish = new long[n];
        long t = 0;
        while (!ready.isEmpty()) {
            int[] p = ready.pollFirst();
            int run = Math.min(q, p[1]);
            t += run;
            if (p[1] > run) { p[1] -= run; ready.addLast(p); }   // not done: back of the line
            else finish[p[0]] = t;
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) { if (i > 0) sb.append(' '); sb.append(finish[i]); }
        System.out.println(sb);
    }

    static long next(DataInputStream in) throws IOException {
        int c = in.read();
        while (c != '-' && (c < '0' || c > '9')) c = in.read();
        boolean neg = c == '-';
        if (neg) c = in.read();
        long r = 0;
        while (c >= '0' && c <= '9') { r = r * 10 + (c - '0'); c = in.read(); }
        return neg ? -r : r;
    }
}
