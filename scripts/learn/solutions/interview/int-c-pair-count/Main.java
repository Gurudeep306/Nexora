import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        in.nextToken(); long T = (long) in.nval;
        long[] a = new long[n];
        for (int k = 0; k < n; k++) { in.nextToken(); a[k] = (long) in.nval; }
        Arrays.sort(a);
        int i = 0, j = n - 1;
        long cnt = 0;
        while (i < j) {
            if (a[i] + a[j] <= T) { cnt += j - i; i++; }   // a[i] fits with all of a[i+1..j]
            else j--;                                      // a[j] fits with nobody left
        }
        System.out.println(cnt);
    }
}
