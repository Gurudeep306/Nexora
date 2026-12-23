import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String[] t = new String(System.in.readAllBytes()).trim().split("\\s+");
        int m = Integer.parseInt(t[0]), q = Integer.parseInt(t[1]), p = 2;
        long[] table = new long[m];
        Arrays.fill(table, -1);                          // -1 = empty
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            String op = t[p++];
            long x = Long.parseLong(t[p++]);
            int i = (int) (x % m), probes = 1;
            while (table[i] != -1 && table[i] != x) { i = (i + 1) % m; probes++; }   // walk to x or a gap
            if (op.equals("insert")) {
                if (table[i] == -1) table[i] = x;
                sb.append(probes).append('\n');
            } else {
                sb.append(table[i] == x ? "found " : "missing ").append(probes).append('\n');
            }
        }
        System.out.print(sb);
    }
}
