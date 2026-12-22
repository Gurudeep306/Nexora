import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        final int cap = Integer.parseInt(st.nextToken());
        int q = Integer.parseInt(st.nextToken());
        // accessOrder = true keeps entries from least to most recently used.
        LinkedHashMap<Long, Long> cache = new LinkedHashMap<Long, Long>(16, 0.75f, true) {
            protected boolean removeEldestEntry(Map.Entry<Long, Long> e) { return size() > cap; }
        };
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            st = new StringTokenizer(br.readLine());
            String op = st.nextToken();
            long k = Long.parseLong(st.nextToken());
            if (op.equals("get")) {
                Long v = cache.get(k);                       // a get counts as a use
                sb.append(v == null ? -1 : v).append('\n');
            } else {
                cache.put(k, Long.parseLong(st.nextToken())); // evicts the eldest when over cap
            }
        }
        System.out.print(sb);
    }
}
