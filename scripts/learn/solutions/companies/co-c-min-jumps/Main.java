import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        long[] a = new long[n];
        for (int i = 0; i < n; i++) { in.nextToken(); a[i] = (long) in.nval; }
        if (n == 1) { System.out.println(0); return; }
        long jumps = 0, end = 0, far = 0;                 // [.., end] is reachable in `jumps` jumps
        for (int i = 0; i < n - 1; i++) {
            far = Math.max(far, i + a[i]);                // reachable with one more jump
            if (i == end) {                               // this level is used up
                if (far <= i) { System.out.println(-1); return; }
                jumps++; end = far;
                if (end >= n - 1) break;
            }
        }
        System.out.println(jumps);
    }
}
