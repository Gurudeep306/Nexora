import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        int[] a = new int[n];
        for (int i = 0; i < n; i++) { in.nextToken(); a[i] = (int) in.nval; }
        int cand = 0, count = 0;
        for (int x : a) {
            if (count == 0) cand = x;          // nothing left: x takes over
            count += (x == cand) ? 1 : -1;     // a vote against cancels one for
        }
        long votes = 0;
        for (int x : a) if (x == cand) votes++;   // the only possible winner: check it
        System.out.println(2 * votes > n ? cand : -1);
    }
}
