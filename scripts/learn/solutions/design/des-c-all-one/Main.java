import java.io.*;
import java.util.*;

public class Main {
    static int[] prv, nxt, fc;
    static void unlink(int c) { nxt[prv[c]] = nxt[c]; prv[nxt[c]] = prv[c]; }
    static void insertAfter(int a, int c) { prv[c] = a; nxt[c] = nxt[a]; prv[nxt[a]] = c; nxt[a] = c; }

    public static void main(String[] args) throws IOException {
        String[] t = new String(System.in.readAllBytes()).trim().split("\\s+");
        int q = Integer.parseInt(t[0]), p = 1;
        prv = new int[q + 2]; nxt = new int[q + 2]; fc = new int[q + 2];   // node 0 = sentinel
        HashMap<String, Integer> cnt = new HashMap<>();
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            String op = t[p++];
            if (op.equals("inc")) {
                String k = t[p++];
                int c = cnt.getOrDefault(k, 0);
                if (fc[c + 1] == 0) insertAfter(c, c + 1);       // c + 1 sits right after c
                fc[c + 1]++;
                if (c > 0 && --fc[c] == 0) unlink(c);
                cnt.put(k, c + 1);
            } else if (op.equals("dec")) {
                String k = t[p++];
                Integer cc = cnt.get(k);
                if (cc == null) continue;
                int c = cc;
                if (c > 1) {
                    if (fc[c - 1] == 0) insertAfter(prv[c], c - 1);   // right before c
                    fc[c - 1]++;
                    cnt.put(k, c - 1);
                } else cnt.remove(k);
                if (--fc[c] == 0) unlink(c);
            } else {
                sb.append(op.equals("max") ? prv[0] : nxt[0]).append('\n');
            }
        }
        System.out.print(sb.length() == 0 ? "NONE\n" : sb);
    }
}
