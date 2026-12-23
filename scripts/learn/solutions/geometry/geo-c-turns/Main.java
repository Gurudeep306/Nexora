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
        StringBuilder out = new StringBuilder();
        for (int i = 1; i + 1 < n; i++) {
            // (P[i] − P[i−1]) × (P[i+1] − P[i])
            long c = (x[i] - x[i - 1]) * (y[i + 1] - y[i]) - (y[i] - y[i - 1]) * (x[i + 1] - x[i]);
            out.append(c > 0 ? 'L' : c < 0 ? 'R' : 'S');
        }
        System.out.println(out);
    }
}
