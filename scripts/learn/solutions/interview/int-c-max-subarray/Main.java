import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        in.nextToken(); long cur = (long) in.nval, best = cur;   // a run must be non-empty
        for (int i = 1; i < n; i++) {
            in.nextToken(); long x = (long) in.nval;
            cur = Math.max(x, cur + x);       // extend, or start again here
            best = Math.max(best, cur);
        }
        System.out.println(best);
    }
}
