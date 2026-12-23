import java.io.*;
import java.util.*;

public class Main {
    static HashMap<Long, Long> val = new HashMap<>();
    static HashMap<Long, Integer> freq = new HashMap<>();
    static HashMap<Integer, LinkedHashSet<Long>> bucket = new HashMap<>();   // keeps recency order
    static int minf = 0;

    static void touch(long k) {
        int f = freq.get(k);
        LinkedHashSet<Long> b = bucket.get(f);
        b.remove(k);
        if (b.isEmpty()) { bucket.remove(f); if (minf == f) minf = f + 1; }
        freq.put(k, f + 1);
        bucket.computeIfAbsent(f + 1, z -> new LinkedHashSet<>()).add(k);
    }

    public static void main(String[] args) throws IOException {
        String[] t = new String(System.in.readAllBytes()).trim().split("\\s+");
        int cap = Integer.parseInt(t[0]), q = Integer.parseInt(t[1]), p = 2;
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            String op = t[p++];
            long k = Long.parseLong(t[p++]);
            if (op.equals("get")) {
                if (!val.containsKey(k)) { sb.append("-1\n"); continue; }
                touch(k);
                sb.append(val.get(k)).append('\n');
                continue;
            }
            long v = Long.parseLong(t[p++]);
            if (val.containsKey(k)) { val.put(k, v); touch(k); continue; }
            if (val.size() == cap) {                                      // evict first
                LinkedHashSet<Long> b = bucket.get(minf);
                long old = b.iterator().next();
                b.remove(old);
                if (b.isEmpty()) bucket.remove(minf);
                val.remove(old); freq.remove(old);
            }
            val.put(k, v); freq.put(k, 1);
            bucket.computeIfAbsent(1, z -> new LinkedHashSet<>()).add(k);
            minf = 1;
        }
        System.out.print(sb.length() == 0 ? "NONE\n" : sb);
    }
}
