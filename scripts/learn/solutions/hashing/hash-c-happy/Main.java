import java.io.*;
import java.util.*;

public class Main {
    static long next(long x) { long s = 0; for (; x > 0; x /= 10) s += (x % 10) * (x % 10); return s; }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int q = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            long x = Long.parseLong(st.nextToken());
            HashSet<Long> seen = new HashSet<>();
            while (x != 1 && seen.add(x)) x = next(x);
            sb.append(x == 1 ? "HAPPY" : "SAD").append('\n');
        }
        System.out.print(sb);
    }
}
