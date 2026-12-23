import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        long[] cnt = new long[26];
        for (int i = 0; i < s.length(); i++) cnt[s.charAt(i) - 'a']++;
        PriorityQueue<Long> pq = new PriorityQueue<>();
        for (long c : cnt) if (c > 0) pq.add(c);
        if (pq.size() == 1) { System.out.println(s.length()); return; }   // one letter: 1 bit each
        long bits = 0;
        while (pq.size() > 1) {
            long x = pq.poll(), y = pq.poll();  // the two rarest groups
            bits += x + y;
            pq.add(x + y);
        }
        System.out.println(bits);
    }
}
