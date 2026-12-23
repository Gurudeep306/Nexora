import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        long[] tails = new long[n];              // tails[L-1]: smallest end of a run of length L
        int len = 0;
        for (int i = 0; i < n; i++) {
            in.nextToken(); long x = (long) in.nval;
            int lo = 0, hi = len;                // first tail >= x
            while (lo < hi) { int mid = (lo + hi) >>> 1; if (tails[mid] < x) lo = mid + 1; else hi = mid; }
            tails[lo] = x;                       // a smaller ending, or a longer run
            if (lo == len) len++;
        }
        System.out.println(len);
    }
}
