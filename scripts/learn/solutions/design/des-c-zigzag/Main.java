import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String[] t = new String(System.in.readAllBytes()).trim().split("\\s+");
        int p = 0, k = Integer.parseInt(t[p++]);
        long[][] L = new long[k][];
        for (int i = 0; i < k; i++) {
            int m = Integer.parseInt(t[p++]);
            L[i] = new long[m];
            for (int j = 0; j < m; j++) L[i][j] = Long.parseLong(t[p++]);
        }
        ArrayDeque<int[]> q = new ArrayDeque<>();              // (list, position)
        for (int i = 0; i < k; i++) if (L[i].length > 0) q.add(new int[]{i, 0});
        StringBuilder sb = new StringBuilder();
        while (!q.isEmpty()) {
            int[] c = q.poll();
            if (sb.length() > 0) sb.append(' ');
            sb.append(L[c[0]][c[1]]);
            if (c[1] + 1 < L[c[0]].length) q.add(new int[]{c[0], c[1] + 1});   // back of the line
        }
        System.out.println(sb.length() == 0 ? "EMPTY" : sb.toString());
    }
}
