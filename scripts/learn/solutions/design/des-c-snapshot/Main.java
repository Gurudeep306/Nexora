import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String[] t = new String(System.in.readAllBytes()).trim().split("\\s+");
        int n = Integer.parseInt(t[0]), q = Integer.parseInt(t[1]), p = 2;
        // per cell: parallel lists of snapshot ids and values
        int[][] sid = new int[n][];
        long[][] sval = new long[n][];
        int[] len = new int[n];
        for (int i = 0; i < n; i++) { sid[i] = new int[]{-1, 0}; sval[i] = new long[2]; len[i] = 1; }
        int snap = 0;
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            String op = t[p++];
            if (op.equals("set")) {
                int i = Integer.parseInt(t[p++]);
                long v = Long.parseLong(t[p++]);
                if (sid[i][len[i] - 1] == snap) { sval[i][len[i] - 1] = v; continue; }   // overwrite
                if (len[i] == sid[i].length) {
                    sid[i] = Arrays.copyOf(sid[i], 2 * len[i]);
                    sval[i] = Arrays.copyOf(sval[i], 2 * len[i]);
                }
                sid[i][len[i]] = snap; sval[i][len[i]++] = v;
            } else if (op.equals("snap")) {
                sb.append(snap++).append('\n');
            } else {
                int i = Integer.parseInt(t[p++]), s = Integer.parseInt(t[p++]);
                int lo = 0, hi = len[i];                        // first pair with id > s
                while (lo < hi) { int mid = (lo + hi) >>> 1; if (sid[i][mid] <= s) lo = mid + 1; else hi = mid; }
                sb.append(sval[i][lo - 1]).append('\n');
            }
        }
        System.out.print(sb.length() == 0 ? "NONE\n" : sb);
    }
}
