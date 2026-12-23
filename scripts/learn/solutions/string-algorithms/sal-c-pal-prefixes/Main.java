import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        byte[] s = new String(System.in.readAllBytes()).trim().getBytes();
        int n = s.length, m = 2 * n + 1;
        byte[] t = new byte[m];
        for (int i = 0; i < m; i++) t[i] = (i % 2 == 1) ? s[i / 2] : (byte) '#';
        int[] d = new int[m];   // d[i]: length in s of the longest palindrome centred at t[i]
        int l = 0, r = -1;
        for (int i = 0; i < m; i++) {
            int k = (i > r) ? 0 : Math.min(d[l + r - i], r - i);
            while (i - k - 1 >= 0 && i + k + 1 < m && t[i - k - 1] == t[i + k + 1]) k++;
            d[i] = k;
            if (i + k > r) { l = i - k; r = i + k; }
        }
        // The prefix s[0..L-1] is centred at t[L]; it is a palindrome when that radius reaches it.
        int count = 0;
        for (int L = 1; L <= n; L++) if (d[L] >= L) count++;
        System.out.println(count);
    }
}
