import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken()), W = Integer.parseInt(st.nextToken());
        long[] best = new long[W + 1];
        for (int i = 0; i < n; i++) {
            st = new StringTokenizer(br.readLine());
            int w = Integer.parseInt(st.nextToken());
            long v = Long.parseLong(st.nextToken());
            for (int c = W; c >= w; c--)                         // downwards: each item at most once
                best[c] = Math.max(best[c], best[c - w] + v);    // skip it, or take it
        }
        System.out.println(best[W]);
    }
}
