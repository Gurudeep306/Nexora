import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        byte[] buf = System.in.readAllBytes();
        int st = 0;
        while (buf[st] <= ' ') st++;
        int en = st;
        while (en < buf.length && buf[en] > ' ') en++;
        int n = en - st;
        int[] pi = new int[n], cnt = new int[n + 1];
        for (int i = 1; i < n; i++) {
            int j = pi[i - 1];
            while (j > 0 && buf[st + i] != buf[st + j]) j = pi[j - 1];
            if (buf[st + i] == buf[st + j]) j++;
            pi[i] = j;
        }
        for (int v : pi) cnt[v]++;
        for (int L = n; L >= 1; L--) cnt[pi[L - 1]] += cnt[L];   // push down each border chain
        StringBuilder sb = new StringBuilder();
        for (int L = 1; L <= n; L++) {
            if (L > 1) sb.append(' ');
            sb.append(cnt[L] + 1);
        }
        System.out.println(sb);
    }
}
