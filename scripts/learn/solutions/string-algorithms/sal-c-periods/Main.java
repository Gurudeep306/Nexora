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
        StringBuilder sb = new StringBuilder();
        for (int b = pi[n - 1]; b > 0; b = pi[b - 1]) sb.append(n - b).append(' ');   // border b -> period n - b
        sb.append(n);
        System.out.println(sb);
    }
}
