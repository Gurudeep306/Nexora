import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        long k = Long.parseLong(st.nextToken());
        HashMap<Long, Integer> first = new HashMap<>();
        first.put(0L, -1);                                   // the empty prefix
        long p = 0; int best = 0;
        st = new StringTokenizer(br.readLine());
        for (int j = 0; j < n; j++) {
            p += Long.parseLong(st.nextToken());
            Integer i = first.get(p - k);
            if (i != null) best = Math.max(best, j - i);
            first.putIfAbsent(p, j);                         // keeps the earliest index only
        }
        System.out.println(best);
    }
}
