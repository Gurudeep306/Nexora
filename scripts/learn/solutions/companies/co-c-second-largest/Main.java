import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        long first = -1, second = -1;                      // values are >= 1, so -1 means "none"
        for (int i = 0; i < n; i++) {
            in.nextToken(); long x = (long) in.nval;
            if (x > first) { second = first; first = x; }  // a new largest pushes the old one down
            else if (x < first && x > second) second = x;  // strictly between the two
        }
        System.out.println(second);
    }
}
