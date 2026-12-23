import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String[] t = new String(System.in.readAllBytes()).trim().split("\\s+");
        long B = Long.parseLong(t[0]);
        int q = Integer.parseInt(t[1]), p = 2;
        LinkedHashMap<Long, Long> cache = new LinkedHashMap<>(16, 0.75f, true);   // access order
        long used = 0;
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            String op = t[p++];
            long k = Long.parseLong(t[p++]);
            if (op.equals("get")) {
                Long s = cache.get(k);
                sb.append(s == null ? "-1" : s.toString()).append('\n');
                continue;
            }
            long sz = Long.parseLong(t[p++]);
            Long old = cache.remove(k);
            if (old != null) used -= old;
            cache.put(k, sz);
            used += sz;
            int ev = 0;
            Iterator<Map.Entry<Long, Long>> it = cache.entrySet().iterator();
            while (used > B) {                                         // evict until it fits
                Map.Entry<Long, Long> e = it.next();
                used -= e.getValue();
                it.remove();
                ev++;
            }
            sb.append("evicted ").append(ev).append('\n');
        }
        System.out.print(sb);
    }
}
