import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        long[][] iv = new long[n][2];
        for (int i = 0; i < n; i++) {
            in.nextToken(); iv[i][0] = (long) in.nval;
            in.nextToken(); iv[i][1] = (long) in.nval;
        }
        Arrays.sort(iv, (x, y) -> x[0] != y[0] ? Long.compare(x[0], y[0]) : Long.compare(x[1], y[1]));
        long[] L = new long[n], R = new long[n];
        int k = 0;
        for (long[] b : iv) {
            if (k > 0 && b[0] <= R[k - 1]) R[k - 1] = Math.max(R[k - 1], b[1]);   // joins the last block
            else { L[k] = b[0]; R[k] = b[1]; k++; }
        }
        StringBuilder sb = new StringBuilder().append(k).append('\n');
        for (int i = 0; i < k; i++) sb.append(L[i]).append(' ').append(R[i]).append('\n');
        System.out.print(sb);
    }
}
