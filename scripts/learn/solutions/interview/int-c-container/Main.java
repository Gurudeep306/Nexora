import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        long[] h = new long[n];
        for (int k = 0; k < n; k++) { in.nextToken(); h[k] = (long) in.nval; }
        int i = 0, j = n - 1;
        long best = 0;
        while (i < j) {
            best = Math.max(best, Math.min(h[i], h[j]) * (j - i));
            if (h[i] < h[j]) i++;       // the shorter wall has no better partner left
            else j--;
        }
        System.out.println(best);
    }
}
