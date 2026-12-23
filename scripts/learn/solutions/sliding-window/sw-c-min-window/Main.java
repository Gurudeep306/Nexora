import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim(), t = br.readLine().trim();
        int[] need = new int[128];
        int missing = t.length();
        for (int i = 0; i < t.length(); i++) need[t.charAt(i)]++;
        int n = s.length(), l = 0, bl = 0, bestLen = Integer.MAX_VALUE;
        for (int r = 0; r < n; r++) {
            if (need[s.charAt(r)]-- > 0) missing--;
            while (missing == 0) {
                if (r - l + 1 < bestLen) { bestLen = r - l + 1; bl = l; }
                if (++need[s.charAt(l++)] > 0) missing++;
            }
        }
        System.out.println(bestLen == Integer.MAX_VALUE ? "NONE" : s.substring(bl, bl + bestLen));
    }
}
