import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        in.nextToken(); long S = (long) in.nval;
        long[] a = new long[n];
        for (int i = 0; i < n; i++) { in.nextToken(); a[i] = (long) in.nval; }
        long tot = 0;
        int left = 0, best = n + 1;
        for (int r = 0; r < n; r++) {
            tot += a[r];                          // widen on the right
            while (tot >= S) {                    // still enough: try narrower
                best = Math.min(best, r - left + 1);
                tot -= a[left++];
            }
        }
        System.out.println(best <= n ? best : 0);
    }
}
