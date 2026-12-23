import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String[] t = new String(System.in.readAllBytes()).trim().split("\\s+");
        int p = 0, n = Integer.parseInt(t[p++]);
        long[] key = new long[n];
        int[] L = new int[n], R = new int[n];
        Arrays.fill(L, -1); Arrays.fill(R, -1);
        for (int i = 0; i < n; i++) {
            key[i] = Long.parseLong(t[p++]);
            if (i == 0) continue;
            int cur = 0;                                   // walk down from the root to insert
            while (true) {
                if (key[i] < key[cur]) { if (L[cur] < 0) { L[cur] = i; break; } cur = L[cur]; }
                else { if (R[cur] < 0) { R[cur] = i; break; } cur = R[cur]; }
            }
        }
        int[] st = new int[n];
        int sp = 0;
        for (int x = 0; x >= 0; x = L[x]) st[sp++] = x;    // push the left chain of the root
        int q = Integer.parseInt(t[p++]);
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            String op = t[p++];
            if (op.equals("hasNext")) { sb.append(sp > 0).append('\n'); continue; }
            if (sp == 0) { sb.append("NONE\n"); continue; }
            int x = st[--sp];
            sb.append(key[x]).append('\n');
            for (int y = R[x]; y >= 0; y = L[y]) st[sp++] = y;   // the right subtree comes next
        }
        System.out.print(sb);
    }
}
