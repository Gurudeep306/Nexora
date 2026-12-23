import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String[] t = new String(System.in.readAllBytes()).trim().split("\\s+");
        int q = Integer.parseInt(t[0]), p = 1;
        HashMap<Long, Integer> cnt = new HashMap<>();
        int[] fc = new int[q + 2];                // fc[f] = numbers with exactly f copies
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            String op = t[p++];
            long x = Long.parseLong(t[p++]);
            if (op.equals("add")) {
                int c = cnt.getOrDefault(x, 0);
                fc[c]--; fc[c + 1]++;
                cnt.put(x, c + 1);
            } else if (op.equals("delete")) {
                int c = cnt.getOrDefault(x, 0);
                if (c == 0) continue;
                fc[c]--; fc[c - 1]++;
                cnt.put(x, c - 1);
            } else {
                sb.append(x <= q && fc[(int) x] > 0 ? "true\n" : "false\n");
            }
        }
        System.out.print(sb.length() == 0 ? "NONE\n" : sb);
    }
}
