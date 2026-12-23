import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int n = s.length(), bs = 0, bl = 1;
        for (int c = 0; c < 2 * n - 1; c++) {
            int lo = c / 2, hi = lo + c % 2;                   // odd centre or even gap
            while (lo >= 0 && hi < n && s.charAt(lo) == s.charAt(hi)) { lo--; hi++; }
            int len = hi - lo - 1, st = lo + 1;
            if (len > bl || (len == bl && st < bs)) { bs = st; bl = len; }   // longest, then earliest
        }
        System.out.println(s.substring(bs, bs + bl));
    }
}
