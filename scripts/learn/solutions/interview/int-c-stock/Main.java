import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        in.nextToken(); long low = (long) in.nval, best = 0;
        for (int i = 1; i < n; i++) {
            in.nextToken(); long x = (long) in.nval;
            if (x < low) low = x;                   // a cheaper day to buy
            else best = Math.max(best, x - low);    // sell today
        }
        System.out.println(best);
    }
}
