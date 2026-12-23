import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        long B = Long.parseLong(br.readLine().trim());
        String x = br.readLine().trim(), y = br.readLine().trim();
        int n = x.length(), l = 0, best = 0;
        long cost = 0;
        for (int r = 0; r < n; r++) {
            cost += Math.abs(x.charAt(r) - y.charAt(r));
            while (cost > B) { cost -= Math.abs(x.charAt(l) - y.charAt(l)); l++; }
            best = Math.max(best, r - l + 1);
        }
        System.out.println(best);
    }
}
