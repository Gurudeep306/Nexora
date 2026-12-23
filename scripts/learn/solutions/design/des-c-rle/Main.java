import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String[] t = new String(System.in.readAllBytes()).trim().split("\\s+");
        int p = 0, m = Integer.parseInt(t[p++]) / 2;
        long[] left = new long[m], val = new long[m];
        for (int i = 0; i < m; i++) { left[i] = Long.parseLong(t[p++]); val[i] = Long.parseLong(t[p++]); }
        int q = Integer.parseInt(t[p++]), i = 0;
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            p++;                                         // the word "next"
            long n = Long.parseLong(t[p++]), last = -1;
            while (i < m && n > 0) {
                if (left[i] >= n) {                      // this run covers the rest
                    left[i] -= n; last = val[i]; n = 0;
                    if (left[i] == 0) i++;
                } else { n -= left[i]; i++; }            // eat the whole run
            }
            sb.append(n == 0 ? last : -1).append('\n');
        }
        System.out.print(sb);
    }
}
