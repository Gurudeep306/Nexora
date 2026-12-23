import java.io.*;

public class Main {
    static boolean isPal(String s, int i, int j) {
        while (i < j) if (s.charAt(i++) != s.charAt(j--)) return false;
        return true;
    }

    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int lo = 0, hi = s.length() - 1;
        boolean ok = true;
        while (lo < hi) {
            if (s.charAt(lo) != s.charAt(hi)) { ok = isPal(s, lo + 1, hi) || isPal(s, lo, hi - 1); break; }
            lo++; hi--;
        }
        System.out.println(ok ? "YES" : "NO");
    }
}
