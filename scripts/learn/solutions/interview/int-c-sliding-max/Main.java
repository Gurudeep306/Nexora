import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        in.nextToken(); int k = (int) in.nval;
        long[] a = new long[n];
        for (int i = 0; i < n; i++) { in.nextToken(); a[i] = (long) in.nval; }
        int[] dq = new int[n];                           // indices; their values fall front to back
        int head = 0, tail = 0;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            while (tail > head && a[dq[tail - 1]] <= a[i]) tail--;   // can never win again
            dq[tail++] = i;
            if (dq[head] <= i - k) head++;               // left the window
            if (i >= k - 1) {
                if (sb.length() > 0) sb.append(' ');
                sb.append(a[dq[head]]);                  // the front is the maximum
            }
        }
        System.out.println(sb);
    }
}
