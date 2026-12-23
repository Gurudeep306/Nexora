import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        long take = 0, skip = 0;               // best with this stall run / skipped
        for (int i = 0; i < n; i++) {
            in.nextToken(); long x = (long) in.nval;
            long t = skip + x;                 // running it: the previous was skipped
            skip = Math.max(take, skip);
            take = t;
        }
        System.out.println(Math.max(take, skip));
    }
}
