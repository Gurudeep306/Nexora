import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        long d = Long.parseLong(st.nextToken());
        HashMap<Long, Long> cnt = new HashMap<>();
        st = new StringTokenizer(br.readLine());
        for (int i = 0; i < n; i++) cnt.merge(Long.parseLong(st.nextToken()), 1L, Long::sum);
        long ans = 0;
        for (Map.Entry<Long, Long> e : cnt.entrySet()) {
            long c = e.getValue();
            if (d == 0) ans += c * (c - 1) / 2;                      // pairs inside one group
            else ans += c * cnt.getOrDefault(e.getKey() + d, 0L);    // count each pair from its smaller value
        }
        System.out.println(ans);
    }
}
