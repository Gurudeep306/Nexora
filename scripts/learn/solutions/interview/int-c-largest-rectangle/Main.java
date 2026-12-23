import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        long[] h = new long[n + 1];                       // h[n] = 0: a sentinel that pops everything
        for (int i = 0; i < n; i++) { in.nextToken(); h[i] = (long) in.nval; }
        int[] sj = new int[n + 1];
        long[] sy = new long[n + 1];
        int top = 0;
        long best = 0;
        for (int i = 0; i <= n; i++) {
            int start = i;
            while (top > 0 && sy[top - 1] >= h[i]) {
                top--;
                best = Math.max(best, sy[top] * (i - sj[top]));   // widest rectangle of that height
                start = sj[top];                                  // the new bar reaches back this far
            }
            sj[top] = start; sy[top] = h[i]; top++;
        }
        System.out.println(best);
    }
}
