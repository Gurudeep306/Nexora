import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        long[] a = new long[n];
        for (int i = 0; i < n; i++) { in.nextToken(); a[i] = (long) in.nval; }
        ArrayList<Long> lead = new ArrayList<>();
        long best = Long.MIN_VALUE;                       // maximum of everything to the right
        for (int i = n - 1; i >= 0; i--) if (a[i] > best) { lead.add(a[i]); best = a[i]; }
        StringBuilder sb = new StringBuilder();
        for (int i = lead.size() - 1; i >= 0; i--) { sb.append(lead.get(i)); if (i > 0) sb.append(' '); }   // original order
        System.out.println(sb);
    }
}
