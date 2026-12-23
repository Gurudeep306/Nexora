import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        String[] s = new String[n];
        int[][] parts = new int[n][];
        Integer[] idx = new Integer[n];
        for (int i = 0; i < n; i++) {
            s[i] = br.readLine().trim();
            String[] t = s[i].split("\\.");
            parts[i] = new int[t.length];
            for (int k = 0; k < t.length; k++) parts[i][k] = Integer.parseInt(t[k]);
            idx[i] = i;
        }
        Arrays.sort(idx, (x, y) -> {
            int[] a = parts[x], b = parts[y];
            for (int k = 0; k < Math.min(a.length, b.length); k++) if (a[k] != b[k]) return Integer.compare(a[k], b[k]);
            return Integer.compare(a.length, b.length);
        });
        StringBuilder sb = new StringBuilder();
        for (int i : idx) sb.append(s[i]).append('\n');
        System.out.print(sb);
    }
}
