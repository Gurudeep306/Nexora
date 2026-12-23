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
        int[] pi = new int[n];
        for (int i = 1; i < n; i++) {
            int j = pi[i - 1];
            while (j > 0 && s[i] != s[j]) j = pi[j - 1];   // next shorter border
            if (s[i] == s[j]) j++;
            pi[i] = j;
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            if (i > 0) sb.append(' ');
            sb.append(pi[i]);
        }
        System.out.println(sb);
    }
}
