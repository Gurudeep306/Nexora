import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        long[] g = new long[n], c = new long[n];
        long total = 0;
        for (int i = 0; i < n; i++) { in.nextToken(); g[i] = (long) in.nval; total += g[i]; }
        for (int i = 0; i < n; i++) { in.nextToken(); c[i] = (long) in.nval; total -= c[i]; }
        if (total < 0) { System.out.println(-1); return; }        // not enough fuel overall
        int start = 0; long tank = 0;
        for (int i = 0; i < n; i++) {
            tank += g[i] - c[i];
            if (tank < 0) { start = i + 1; tank = 0; }            // nothing in [start, i] works
        }
        System.out.println(start);
    }
}
