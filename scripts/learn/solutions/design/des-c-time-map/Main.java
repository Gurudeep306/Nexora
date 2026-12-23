import java.io.*;
import java.util.*;

public class Main {
    static class Entries { ArrayList<Long> ts = new ArrayList<>(); ArrayList<String> vs = new ArrayList<>(); }

    public static void main(String[] args) throws IOException {
        String[] t = new String(System.in.readAllBytes()).trim().split("\\s+");
        int q = Integer.parseInt(t[0]), p = 1;
        HashMap<String, Entries> store = new HashMap<>();
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            String op = t[p++], key = t[p++];
            if (op.equals("set")) {
                String v = t[p++];
                long time = Long.parseLong(t[p++]);
                Entries e = store.computeIfAbsent(key, z -> new Entries());
                e.ts.add(time); e.vs.add(v);                         // stays sorted
            } else {
                long time = Long.parseLong(t[p++]);
                Entries e = store.get(key);
                int lo = 0, hi = e == null ? 0 : e.ts.size();       // first index with time > t
                while (lo < hi) { int mid = (lo + hi) >>> 1; if (e.ts.get(mid) <= time) lo = mid + 1; else hi = mid; }
                sb.append(lo > 0 ? e.vs.get(lo - 1) : "-").append('\n');
            }
        }
        System.out.print(sb.length() == 0 ? "NONE\n" : sb);
    }
}
