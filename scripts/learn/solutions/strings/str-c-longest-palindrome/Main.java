import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int n = s.length(), bestL = 0, bestLen = 1;
        for (int c = 0; c < n; c++) {
            for (int e = 0; e < 2; e++) {
                int lo = c, hi = c + e;
                while (lo >= 0 && hi < n && s.charAt(lo) == s.charAt(hi)) { lo--; hi++; }
                int len = hi - lo - 1;
                if (len > bestLen || (len == bestLen && lo + 1 < bestL)) { bestL = lo + 1; bestLen = len; }
            }
        }
        System.out.println(s.substring(bestL, bestL + bestLen));
    }
}
