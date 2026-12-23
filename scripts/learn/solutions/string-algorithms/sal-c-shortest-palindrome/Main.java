import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String s = new String(System.in.readAllBytes()).trim().split("\\s+")[0];
        String r = new StringBuilder(s).reverse().toString();
        char[] t = (s + "#" + r).toCharArray();
        int m = t.length;
        int[] pi = new int[m];
        for (int i = 1; i < m; i++) {
            int j = pi[i - 1];
            while (j > 0 && t[i] != t[j]) j = pi[j - 1];
            if (t[i] == t[j]) j++;
            pi[i] = j;
        }
        int k = pi[m - 1];   // longest palindromic prefix of s
        System.out.println(r.substring(0, s.length() - k) + s);
    }
}
