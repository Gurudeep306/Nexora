import java.io.*;
import java.util.*;

public class Main {
    static BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
    static StringTokenizer st;
    static String next() throws IOException {
        while (st == null || !st.hasMoreTokens()) st = new StringTokenizer(br.readLine());
        return st.nextToken();
    }

    public static void main(String[] args) throws IOException {
        int n = Integer.parseInt(next());
        StringBuilder sb = new StringBuilder();
        for (int mask = 1; mask < (1 << n); mask++) {
            StringBuilder line = new StringBuilder();
            for (int i = 0; i < n; i++)
                if ((mask >> i & 1) == 1) line.append(line.length() > 0 ? " " : "").append(i + 1);
            sb.append(line).append('\n');
        }
        System.out.print(sb);
    }
}
