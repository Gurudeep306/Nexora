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
        int p = n - pi[n - 1];            // the smallest period
        System.out.println(n % p == 0 ? n / p : 1);
    }
}
