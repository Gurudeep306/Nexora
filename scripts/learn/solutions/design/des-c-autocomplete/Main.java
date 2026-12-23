import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String[] t = new String(System.in.readAllBytes()).trim().split("\\s+");
        int n = Integer.parseInt(t[0]);
        String[] prods = Arrays.copyOfRange(t, 1, 1 + n);
        String w = t[1 + n];
        Arrays.sort(prods);
        StringBuilder sb = new StringBuilder();
        for (int i = 1; i <= w.length(); i++) {
            String pre = w.substring(0, i);
            int lo = 0, hi = n;                                  // first word >= prefix
            while (lo < hi) { int mid = (lo + hi) >>> 1; if (prods[mid].compareTo(pre) < 0) lo = mid + 1; else hi = mid; }
            int start = sb.length();
            for (int k = lo; k < Math.min(n, lo + 3) && prods[k].startsWith(pre); k++) {
                if (sb.length() > start) sb.append(' ');
                sb.append(prods[k]);
            }
            if (sb.length() == start) sb.append('-');
            sb.append('\n');
        }
        System.out.print(sb);
    }
}
