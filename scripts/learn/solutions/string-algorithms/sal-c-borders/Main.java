import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        byte[] buf = System.in.readAllBytes();
        int st = 0;
        while (buf[st] <= ' ') st++;
        int en = st;
        while (en < buf.length && buf[en] > ' ') en++;
        int n = en - st;
        int[] pi = new int[n];
        for (int i = 1; i < n; i++) {
            int j = pi[i - 1];
            while (j > 0 && buf[st + i] != buf[st + j]) j = pi[j - 1];
            if (buf[st + i] == buf[st + j]) j++;
            pi[i] = j;
        }
        int[] out = new int[n];
        int k = 0;
        for (int b = pi[n - 1]; b > 0; b = pi[b - 1]) out[k++] = b;   // the border chain
        StringBuilder sb = new StringBuilder();
        sb.append(k).append('\n');
        for (int i = k - 1; i >= 0; i--) {
            sb.append(out[i]);
            if (i > 0) sb.append(' ');
        }
        System.out.println(sb);
    }
}
