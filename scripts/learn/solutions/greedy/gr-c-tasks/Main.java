import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        String s = st.nextToken();
        long c = Long.parseLong(st.nextToken());
        long[] cnt = new long[26];
        for (int i = 0; i < s.length(); i++) cnt[s.charAt(i) - 'A']++;
        long m = 0, k = 0;
        for (long x : cnt) m = Math.max(m, x);
        for (long x : cnt) if (x == m) k++;
        long frames = (m - 1) * (c + 1) + k;            // shape set by the top letter
        System.out.println(Math.max(s.length(), frames));
    }
}
