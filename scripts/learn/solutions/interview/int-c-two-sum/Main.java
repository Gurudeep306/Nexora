import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        in.nextToken(); long T = (long) in.nval;
        long[] a = new long[n];
        for (int i = 0; i < n; i++) { in.nextToken(); a[i] = (long) in.nval; }
        HashMap<Long, Integer> first = new HashMap<>(n * 2);  // value -> smallest index seen
        for (int j = 0; j < n; j++) {
            Integer i = first.get(T - a[j]);
            if (i != null) {
                System.out.println(i + " " + j);
                return;
            }
            first.putIfAbsent(a[j], j);
        }
        System.out.println(-1);
    }
}
