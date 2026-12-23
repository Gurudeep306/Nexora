import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken();
        int n = (int) in.nval;
        long[] x = new long[n], y = new long[n];
        for (int i = 0; i < n; i++) {
            in.nextToken(); x[i] = (long) in.nval;
            in.nextToken(); y[i] = (long) in.nval;
        }
        boolean left = false, right = false;
        for (int i = 0; i < n; i++) {
            int a = (i + n - 1) % n, b = (i + 1) % n;          // the corner i, with its neighbours
            long c = (x[i] - x[a]) * (y[b] - y[i]) - (y[i] - y[a]) * (x[b] - x[i]);
            if (c > 0) left = true;
            if (c < 0) right = true;
        }
        System.out.println(left && right ? "NO" : "YES");
    }
}
