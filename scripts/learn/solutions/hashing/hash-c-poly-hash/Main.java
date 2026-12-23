import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        final long MOD = 1000000007L;
        int q = Integer.parseInt(br.readLine().trim());
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < q; i++) {
            String w = br.readLine().trim();
            long h = 0;
            for (int j = 0; j < w.length(); j++) h = (h * 31 + (w.charAt(j) - 'a' + 1)) % MOD;
            sb.append(h).append('\n');
        }
        System.out.print(sb);
    }
}
