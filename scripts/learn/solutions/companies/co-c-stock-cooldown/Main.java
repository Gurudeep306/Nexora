import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        long hold = Long.MIN_VALUE / 4, sold = 0, rest = 0;
        for (int i = 0; i < n; i++) {
            in.nextToken(); long x = (long) in.nval;
            long h2 = Math.max(hold, rest - x);    // keep holding, or buy from rest
            long s2 = hold + x;                    // sell today
            long r2 = Math.max(rest, sold);        // stay out, or finish the cooldown
            hold = h2; sold = s2; rest = r2;       // all three from yesterday's values
        }
        System.out.println(Math.max(sold, rest));
    }
}
