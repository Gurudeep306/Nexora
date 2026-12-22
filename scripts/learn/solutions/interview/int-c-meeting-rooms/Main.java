import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        long[] ev = new long[2 * n];
        for (int i = 0; i < n; i++) {
            in.nextToken(); long s = (long) in.nval;
            in.nextToken(); long e = (long) in.nval;
            ev[2 * i] = s * 2 + 1;          // start: odd, so at equal times it sorts after an end
            ev[2 * i + 1] = e * 2;          // end: even
        }
        Arrays.sort(ev);
        int cur = 0, best = 0;
        for (long x : ev) { cur += (x & 1) == 1 ? 1 : -1; best = Math.max(best, cur); }
        System.out.println(best);
    }
}
