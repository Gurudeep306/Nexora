import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        int[] first = new int[2 * n + 1];                    // running sum s lives at s + n
        Arrays.fill(first, Integer.MIN_VALUE);
        first[n] = -1;                                       // sum 0 before the array starts
        int p = 0, best = 0;
        for (int i = 0; i < n; i++) {
            in.nextToken();
            p += (int) in.nval == 1 ? 1 : -1;
            if (first[p + n] != Integer.MIN_VALUE) best = Math.max(best, i - first[p + n]);
            else first[p + n] = i;                           // keep only the earliest position
        }
        System.out.println(best);
    }
}
