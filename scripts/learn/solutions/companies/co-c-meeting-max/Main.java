import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        long[] key = new long[n];                        // end * 2^31 + start, so sorting sorts by end
        for (int i = 0; i < n; i++) {
            in.nextToken(); long s = (long) in.nval;
            in.nextToken(); long e = (long) in.nval;
            key[i] = (e << 31) | s;
        }
        Arrays.sort(key);                                // earliest end first
        long end = Long.MIN_VALUE; int cnt = 0;
        for (long k : key) {
            long s = k & ((1L << 31) - 1), e = k >>> 31;
            if (s >= end) { cnt++; end = e; }            // fits after the last chosen meeting
        }
        System.out.println(cnt);
    }
}
