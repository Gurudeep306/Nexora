import java.io.*;

public class Main {
    static long gcd(long a, long b) { return b == 0 ? a : gcd(b, a % b); }

    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken();
        int n = (int) in.nval;
        long[] x = new long[n], y = new long[n];
        for (int i = 0; i < n; i++) {
            in.nextToken(); x[i] = (long) in.nval;
            in.nextToken(); y[i] = (long) in.nval;
        }
        long twice = 0, boundary = 0;
        for (int i = 0; i < n; i++) {
            int j = (i + 1) % n;
            twice += x[i] * y[j] - x[j] * y[i];                               // shoelace
            boundary += gcd(Math.abs(x[j] - x[i]), Math.abs(y[j] - y[i]));    // lattice points on this edge, not counting P_i
        }
        twice = Math.abs(twice);
        long inside = (twice - boundary + 2) / 2;                             // Pick: A = I + B/2 − 1
        System.out.println(inside + " " + boundary);
    }
}
