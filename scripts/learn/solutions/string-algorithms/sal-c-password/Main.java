import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        byte[] buf = System.in.readAllBytes();
        int st = 0;
        while (buf[st] <= ' ') st++;
        int en = st;
        while (en < buf.length && buf[en] > ' ') en++;
        int n = en - st;
        byte[] s = new byte[n];
        System.arraycopy(buf, st, s, 0, n);
        int[] z = new int[n];
        int l = 0, r = 0;
        for (int i = 1; i < n; i++) {
            if (i < r) z[i] = Math.min(r - i, z[i - l]);
            while (i + z[i] < n && s[z[i]] == s[i + z[i]]) z[i]++;
            if (i + z[i] > r) { l = i; r = i + z[i]; }
        }
        int mid = 0;   // longest prefix seen strictly inside
        for (int j = 1; j < n; j++) mid = Math.max(mid, Math.min(z[j], n - 1 - j));
        for (int i = 1; i < n; i++)   // longest prefix-suffix first
            if (i + z[i] == n && z[i] <= mid) {
                System.out.println(new String(s, 0, z[i]));
                return;
            }
        System.out.println("NONE");
    }
}
